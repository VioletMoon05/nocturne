import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'

// Crown Street's shopfitters use the same packed cast metal, rippled
// milk glass, vitreous enamel and dark marble scans as the older district.
// The fillets below pick up a strip of light from the adjacent opaline.
export const coal=0x0c1726, garnet=0x581b2a, brass=0xc78446, copper=0x844731
export const gold=0xffc479, ivory=0xffefbe, steel=0x6a8998, ice=0x91eeeb, jade=0x155368
export const side=[-1,1]
export const ramp=(a,b,t)=>Math.max(0,Math.min(1,(t-a)/(b-a)))

export function leaf(d,points,c,kind='metal',scale){
  const a=points[0],b=points[1],v=points.at(-1)
  const back=(b[0]-a[0])*(v[1]-a[1])<(b[1]-a[1])*(v[0]-a[0])
  if(scale){
    const colors=scale.map(k=>tint(c,k))
    patch(d,back?[...points].reverse():points,back?colors.reverse():colors,kind)
  } else d.face(back?[...points].reverse():points,c,kind)
}

export function backing(d,x,y,z,w,h,c,trim=gold) {
  d.block(x,y-.022,.474*z,w+.132,h+.049,z*.991,coal,'metal',.107)
  d.block(x,y,.756*z,w,h,.479*z,c,'enamel',.068)
  for(const a of [0,h]){
    d.block(x,y+a-.031,.725*z,w+.141,.068,.704*z,brass,'metal',.075)
    d.panel(x,y+a+.003,z*1.077+.003,w-.051,.018,trim,'diffuser')
  }
}

// Smoothly faceted tube in the XY plane. Separate rings at hard corners
// retain the tube diameter and avoid stacking end caps at every point.
export function bend(d,points,r,c,k='diffuser',n=6){
  const batch=d.batch(k),col=tint(c,1)
  const loop=points[0].every((value,i)=>Math.abs(points.at(-1)[i]-value)<.000001)
  let distance=0
  for(let j=0;j<points.length;j++){
    const p=points[j-1]??points[loop?points.length-2:0],q=points[j+1]??points[loop?1:points.length-1]
    const x=q[0]-p[0],y=q[1]-p[1],scale=1/(Math.hypot(x,y)||1)
    const [u,v,w]=points[j]
    if(j)distance+=Math.hypot(u-p[0],v-p[1],w-p[2])
    const base=batch.p.length/3
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,dx=-y*scale*cos(a),dy=x*scale*cos(a),dz=sin(a)
      d.vertex(batch,u+r*dx,v+r*dy,w+r*dz,dx,dy,dz,col,.48*a*r,.48*distance)
      if(j&&i){
        const id=base+i
        batch.i.push(id-n-2,id-n-1,id,id-n-2,id,id-1)
      }
    }
  }
}

export function cable(d,x,y,z,rx,ry,start,end,r,c,k='diffuser',n=24){
  bend(d,Array.from({length:n+1},(_,i)=>{
    const a=start+(end-start)*i/n
    return [x+rx*cos(a),y+ry*sin(a),z]
  }),r,c,k)
}

// A narrow row of individually gated bulbs. The warm glass pigment still
// shows through each unlit lamp as the cam turns. Only this small material
// buffer is dynamic. The joinery and shop windows remain static.
export function circuit(d,mode,offset,draw){
  const a=d.batch('lamp').color
  const start=a.length
  draw()
  ;(d.circuits??=[]).push({start,end:a.length,mode,offset})
}

function gate(mode,p,t){
  const tail=t=>Math.exp(-Math.max(0,t)*3.6)*ramp(-.064,.012,t)
  if(mode==='wave'){
    const u=(t*.813-p*.107+4)%1
    return .39+1.38*Math.exp(-u*5.2)*ramp(0,.076,u)
  }
  if(mode==='heat')return 1+.25*sin(t*3.58+p)+.12*sin(t*5.9+p)
  if(mode==='call'){
    const u=(t+.4)%7.6
    const v=u-p*.089
    return .156+1.914*(tail(v)+tail(v-2.31)+tail(v-3.75))
  }
  if(mode==='line'){
    const u=(t+.4)%7.6
    return .27+1.127*ramp(.45,1,u)*ramp(6.2,5.1,u)
  }
  return .71+.69*(.5+.5*sin(t*3.134-p))**4
}

export function switchboard(ctx,d,group){
  const lamps=group.children.find(o=>o.name.endsWith(' • lamp'))
  if(!lamps||!d.circuits)return
  const attr=lamps.geometry.attributes.color,base=attr.array.slice()
  const contacts=d.circuits
  let last=-1
  ctx.updates.push((_,time)=>{
    if(!lamps.geometry.drawRange.count||!Number.isFinite(time))return
    const frame=Math.floor(time*25)
    if(frame===last)return
    last=frame
    for(const {start,end,mode,offset} of contacts){
      const v=gate(mode,offset,frame/25)
      for(let j=start;j<end;j++)attr.array[j]=base[j]*v
    }
    attr.needsUpdate=true
  })
}

// Keep the paving exactly where it was. Only the undersides of newly
// projecting cornices or blades enter the camera collision system.
export function awningBox(ctx,d,x,y,z,w,h,b){
  const [u,v,q]=d.world(x,y,z)
  const turned=Math.abs(d.s)>.5
  ctx.nav.wall(u,v,q,turned?b:w,h,turned?w:b)
  ctx.nav.air(u,v,q,turned?b:w,h,turned?w:b)
}
