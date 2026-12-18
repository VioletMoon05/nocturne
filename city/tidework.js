import { cos, sin, HALF, BLACK, tint } from './draft.js'

export const slate=0x2d3458, stone=0x4b4762, edge=0x8f7a80, dark=0x0b1127
export const brass=0xdb9061, copper=0x81503e, iron=0x231e30, bronze=0x593339
export const pearl=0xffe4ad, honey=0xffac57, green=0x70fdea, red=0xff3326

export function glint(ctx,d,x,y,z,color,power=1,size=0,opacity=.45){
  const [u,v,w]=d.world(x,y,z)
  const handle=ctx.water?.lamp?.(u,v,w,color,power)
  if(size>0)ctx.glow(u,v,w,color,size,opacity)
  return handle
}

// Spandrel in the XY plane with a shaded soffit. Positive Z is the river side.
// The keystone and the thin band around the opening carry the two light colors.
export function arch(d,x,y,z,width,spring,rise,height,depth,col,trim=edge,steps=12) {
  const profile=(i,p=0)=>{
    const a=Math.PI*(i/steps)
    return [x-(width*.5+p)*cos(a),y+spring+(rise+p)*sin(a)]
  }
  for(let i=0;i<steps;i++){
    const [a,b]=profile(i),[c,e]=profile(i+1)
    d.face([[a,b,z],[c,e,z],[c,y+height,z],[a,y+height,z]],col)
    if(depth)d.face([[a,b,z-depth],[c,e,z-depth],[c,e,z],[a,b,z]],i<steps*.31?0x433141:dark)
    if(trim) {
      const [f,g]=profile(i,.12),[h,k]=profile(i+1,.12)
      d.face([[a,b,z+.014],[c,e,z+.014],[h,k,z+.014],[f,g,z+.014]],i%2?trim:tint(trim,.81),'metal')
    }
  }
  if(trim)d.block(x,y+spring+rise-.074,z+.031,.24,.308,.115,trim,'metal')
}

export function post(ctx,d,x,y,z,h=3.6,tone=pearl,power=.73,glow=1.8) {
  const r=Math.min(.176,h*.062)
  d.column(x,y,z,r*1.03,h*.128,iron,'metal',r*.76,6,0,false)
  d.column(x,y+h*.128,z,r*.435,h*.76,copper,'metal',r*.285,5,0,false)
  d.column(x,y+h*.887,z,r*.861,h*.039,bronze,'metal',r*1.123,6,0,false)
  d.column(x,y+h*.926,z,r*.815,h*.107,tint(tone,1.622),'lamp',r*1.041,7)
  d.column(x,y+h*1.033,z,r*1.232,h*.041,iron,'metal',r*.126,7)
  glint(ctx,d,x,y+h*.973,z,tone,power,glow,.53)
}

export function railing(d,left,right,y,z,h=.925,spacing=.283,bright=true) {
  const n=Math.max(2,Math.round((right-left)/spacing))
  const a=(left+right)/2,w=right-left
  d.block(a,y,z,w,.105,.161,iron,'metal')
  d.block(a,y+h,z,w,.079,.128,bright?copper:iron,'metal')
  if(bright)d.block(a,y+h+.068,z,w+.019,.027,.141,brass,'metal')
  for(let i=0;i<=n;i++){
    const f=left+w*i/n,b=i%5===0?.081:.038
    // Broad ribbon faces on both sides, full rectangular posts only at joints.
    if(i%5===0)d.block(f,y,z,b,h,.072,iron,'metal')
    else d.panel(f,y+.102,z,b,h-.102,0x17142a,'shade')
  }
}

export function darkArch(d,x,y,z,w,h,rise,col=BLACK,steps=10){
  d.panel(x,y,z,w,h,col,'dark')
  const cap=[[x-w*.5,y+h,z]]
  for(let i=1;i<=steps;i++){
    const a=Math.PI*(1-i/steps)
    cap.push([x+.5*w*cos(a),y+h+rise*sin(a),z])
  }
  d.face(cap.reverse(),col,'dark')
}
