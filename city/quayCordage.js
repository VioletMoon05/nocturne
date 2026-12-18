import * as THREE from 'three'
import { TAU, HALF, tint, cos, sin } from './draft.js'

export const span=(count,point)=>Array.from({length:count+1},(_,i)=>point(i/count))

// Carry one cross-section along each run of hemp. A transported frame
// keeps the lay continuous through the top of a coil and round a cleat.
export function hawser(d,points,r=.023,col=0xc08f5b,n=8,kind='cloth'){
  const batch=d.batch(kind)
  const base=batch.p.length/3
  const a=new THREE.Vector3(),u=new THREE.Vector3(),b=new THREE.Vector3()
  const s=new THREE.Vector3(),p=new THREE.Vector3(),v=new THREE.Vector3()
  const last=points.length-1
  const closed=points[0].every((v,i)=>Math.abs(v-points[last][i])<1e-6)
  let length=0
  for(let j=0;j<points.length;j++){
    const prev=points[j===0?(closed?last-1:0):j-1]
    const next=points[j===last?(closed?1:last):j+1]
    p.fromArray(points[j]);u.fromArray(next).sub(s.fromArray(prev)).normalize()
    if(j===0)a.set(Math.abs(u.y)>.88?1:0,Math.abs(u.y)>.88?0:1,0)
    if(j)length+=p.distanceTo(s)
    b.crossVectors(u,a).normalize()
    a.crossVectors(b,u).normalize()
    for(let i=0;i<=n;i++){
      const t=TAU*i/n
      v.copy(a).multiplyScalar(cos(t)).addScaledVector(b,sin(t))
      const l=r*(kind==='cloth'?1+.029*cos(3*t-length*112):1)
      const tone=tint(col,.91+.093*v.y)
      d.vertex(batch,p.x+l*v.x,p.y+l*v.y,p.z+l*v.z,v.x,v.y,v.z,tone,i/n,length/8)
      if(i===n||j===0)continue
      const k=base+j*(n+1)+i
      batch.i.push(k-n-1,k-n,k,k,k-n,k+1)
    }
  }
}

// A closed 3D lifering with distinct red canvas bindings. The canvas
// stencil follows the front of the torus, reversed on the lower arc.
export function lifeRing(d,scale=1,station=true){
  const radius=.326*scale,section=.079*scale,depth=.071*scale
  const brass=0xbf834c,rust=0x914129,off=0xf7dcb1
  const round=(a,b,dr=0)=>[(radius+(section+dr)*cos(b))*sin(a),(radius+(section+dr)*cos(b))*cos(a),(depth+dr)*sin(b)]
  if(station){
    for(const s of [-1,1]){
      d.block(s*.099,-.318,-.095,.059,.618,.043,0x2a333a,'iron',.009)
      d.block(s*.099,.271,-.082,.062,.038,.062,brass,'brass')
      d.rod([s*.104,-.317,-.094],[s*.156,-.359,.017],.014,brass,'brass',8)
      d.rod([s*.155,-.358,.017],[s*.166,-.319,.067],.014,brass,'brass',8)
      d.button(s*.165,-.323,.062,.018,brass)
    }
    d.block(0,.219,-.035,.066,.028,.148,0x916850,'brass')
    d.rod([0,.23,.033],[0,.264,.051],.021,brass,'brass',8,.017,true)
  }
  const sides=station?80:48,rows=station?14:10
  for(let i=0;i<sides;i++){
    const t=((i+sides/8)%(sides/4))
    const band=Math.min(t+.5,sides/4-t-.5)
    const strake=band<sides*.026
    const fold=band<sides*.026+1
    const dr=strake?.005:fold?.002:0
    const col=strake?0xbf3a1f:fold?0x874231:off
    const batch=d.batch('milk'),index=batch.p.length/3
    for(let k=0;k<=1;k++){
      const u=(i+k)/sides,a=TAU*u-HALF
      for(let j=0;j<=rows;j++){
        const b=TAU*j/rows
        const [x,y,z]=round(a,b,dr)
        const c=tint(col,.869+.17*sin(b)+.037*sin(a*7)+.043*cos(a*31))
        d.vertex(batch,x,y,z,cos(b)*sin(a),cos(b)*cos(a),sin(b),c,u,j<=rows/2?.5+.5*cos(b):0)
        if(k&&j){
          const ix=index+rows+1+j
          batch.i.push(ix-rows-2,ix-1,ix,ix,ix-rows-1,ix-rows-2)
        }
      }
    }
    // Sewn folded edge. Close the section where the binding steps out.
    for(const s of [-1,1]){
      const neighbor=Math.abs(((i+s+.5+sides/8+sides)%(sides/4))-sides/8)
      const other=sides/8-neighbor<sides*.026?.005:sides/8-neighbor<sides*.026+1?.002:0
      if(other>=dr)continue
      const a=TAU*(i+(s>0?1:0))/sides-HALF
      for(let j=0;j<rows;j++){
        const b=j*TAU/rows,h=b+TAU/rows
        d.face([round(a,b,other),round(a,b,dr),round(a,h,dr),round(a,h,other)],rust,'cloth')
      }
    }
  }
  for(let j=0;j<4;j++){
    const a=j*HALF+HALF*.5
    hawser(d,span(12,t=>{
      const k=a+t*HALF
      const r=scale*(.399+.056*sin(Math.PI*t))
      return [r*sin(k),r*cos(k)-.019*sin(Math.PI*t),.029+.021*sin(2*k+.63)]
    }),.011*scale,0xd5ad76,6)
    const p=(h,r,z)=>[scale*(sin(a)*r+cos(a)*h),scale*(cos(a)*r-sin(a)*h),z*scale]
    d.face([p(-.018,.317,.084),p(.018,.317,.084),p(.018,.409,.059),p(-.018,.409,.059)],rust,'enamel')
    d.button(...p(0,.348,.079),.0074*scale,brass)
  }
}