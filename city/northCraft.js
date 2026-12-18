import { TAU, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { enamel } from './northPrint.js'

export const dark=0x0e1120, blue=0x284059, jade=0x175354, bronze=0xb96a43, brass=0xf6a65c
export const pearl=0xffe1aa, flame=0xf24d36, coral=0xff8460, celadon=0x6dead9, blueGlass=0x60badd
export const sides=[-1,1]
export function sign(d,id,x,y,z,w,h,c=dark,hue=0xffffff) {
  d.block(x,y,z,w,h,.102,c,'metal',.034)
  for(const j of sides){
    const u=x+j*(w*.5-.046),v=y+h*(j*.45+.5)
    d.block(u,y+.063,z+.066,.039,h-.126,.045,brass,'metal')
    d.block(x,v,z+.063,w-.06,.031,.03,bronze,'metal')
  }
  enamel(d,id,x,y+.077*h,z+.073,w*.901,h*.846,hue)
}
export function poster(d,id,x,y,z,w=1.23,h=w*1.564) {
  d.block(x,y-.093,z,w+.183,h+.188,.128,blue,'metal',.046)
  d.block(x,y-.051,z+.069,w+.109,h+.102,.077,brass,'metal',.03)
  enamel(d,id,x,y,z+.112,w,h,tint(0xffffff,.745))
}
export function strip(d,a,b,col=brass,r=.027,shine=false) {
  d.rod(a,b,r,col,shine?'lamp':'metal',5)
}
export function garland(d,a,b,sag,r,c,kind='metal',n=14) {
  const p=[]
  for(let i=0;i<=n;i++){
    const t=i/n
    p.push([a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t-4*t*(1-t)*sag,a[2]*(1-t)+b[2]*t])
  }
  d.chain(p,r,c,kind,4)
}
export function glow(ctx,d,x,y,z,col,w,r=0,power=1,opacity=.25) {
  lamp(ctx,...d.world(x,y,z),col,w,opacity,r,power,'railway')
}
export function bulbs(d,x,y,z,w,n,col,r=.052) {
  // Faceted lenses with a brass bezel, never thin crossed sprites.
  for(let i=0;i<n;i++){
    const u=x-w*.5+w*i/Math.max(1,n-1)
    d.rod([u,y,z-.047],[u,y,z+.018],r*1.49,bronze,'metal',6,r*1.12)
    d.rod([u,y,z+.008],[u,y,z+.059],r*1.18,col,'lamp',7,r*.54,true)
  }
}
export function prism(d,x,y,z,rx,ry,col=brass,lit=pearl) {
  const at=a=>[x+rx*cos(a),y+ry*sin(a),z]
  for(let i=0;i<4;i++)d.face([at(i*TAU/4),at((i+1)*TAU/4),[x,y,z+rx*.6]],tint(col,[1,.67,.51,.88][i]),'metal')
  const q=a=>[x+rx*.44*cos(a),y+ry*.44*sin(a),z+rx*.42]
  d.face([q(0),q(1.571),q(3.142),q(4.713)],lit,'diffuser')
}
export function opal(ctx,d,x,y,z,h,r,col,lit=1) {
  const count=8
  d.column(x,y-h*.5,z,r,h,col,'diffuser',r,count)
  for(const k of sides){
    const v=y+k*h*.5
    d.column(x,v-.047,z,r*1.24,.094,brass,'metal',r*1.24,count)
    d.column(x,v+k*.119-.077,z,r*(k>0?1:.37),.154,blue,'metal',r*(k>0?.37:1),count)
  }
  for(let k=0;k<count;k+=2){
    const a=k*TAU/count,u=x+r*cos(a),v=z+r*sin(a)
    strip(d,[u,y-h*.5,v],[u,y+h*.5,v],bronze,.022)
  }
  glow(ctx,d,x,y,z,col,h*1.46+r*7,lit>0?6:0,lit,.3)
}
