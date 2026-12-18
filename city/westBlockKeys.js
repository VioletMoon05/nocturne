import * as THREE from 'three'
import { Draft, HALF, cos, sin, tint } from './draft.js'

export const width=.586
export const offset=2.1
export const top=x=>11.633+.957*sin(x*.445+.313)+.358*sin(x*.284)
export const back=x=>2.462+.437*cos(x*.467-.491)
export const front=(x,down=0,out=0)=>[x,top(x)-down,back(x)-.268*down+out]

// A three-octave piano, C3 to C6. Separate beveled natural and raised
// accidental keys share one vertex buffer and one material in both views.
// Each range rotates about the balance pin of that key. The per-vertex
// hinge follows the contour of the soundboard, even at the two bends.
function key(d,x,black){
  const w=black?.169:.277,l=black?1.844:2.987,z=black?.444:0
  const a=(side,down,rise,bevel=0)=>front(x+side*(w-bevel),down,z+rise)
  const c=black?0x172033:0xffdfa8,rim=black?0x7b6347:0xffefcf
  const base=black?0x171225:0xb3633f
  const b=.037
  const control=(p,q)=>[a(-1,p,q,b),a(1,p,q,b)]
  const [tl,tr]=control(.098,0),[bl,br]=control(l-.094,0)
  const face=(p,c)=>d.face(p,c,'action')
  face([bl,br,tr,tl],c)
  for(const s of [-1,1]){
    const low=a(s,l-.042,-.041),hi=a(s,.035,-.044)
    const corner=s===-1?tl:tr,stop=s===-1?bl:br
    face([low,hi,corner,stop],s===-1?rim:tint(c,.61))
    face([low,hi,a(s,.035,black?-.447:-.314),a(s,l-.042,black?-.447:-.314)],tint(base,.384))
  }
  for(const [h,one,two] of [[.035,tl,tr],[l-.042,bl,br]]){
    face([a(-1,h,-.043),a(1,h,-.043),two,one],h<1?rim:tint(c,.711))
    face([a(-1,h,-.043),a(1,h,-.043),a(1,h,black?-.447:-.314),a(-1,h,black?-.447:-.314)],base)
  }
  if(black){
    face([a(-1,l-.154,.008,.055),a(1,l-.154,.008,.055),a(1,l-.119,.008,.055),a(-1,l-.119,.008,.055)],0xbb8758)
  }
}

export function keyboard(surfaces,site){
  const d=new Draft({action:surfaces.silkGlass},'Grand • Long Play action')
  const data=d.batch('action'),spans=[]
  let index=0
  for(let note=48;note<=84;note++){
    const black=[1,3,6,8,10].includes(note%12)
    const x=(index-(black?11:10.5))*width
    const start=data.p.length
    key(d,x,black)
    spans.push({note,black,start,end:data.p.length,amount:0})
    if(!black)index++
  }
  const bank=d.finish(site),mesh=bank.children[0]
  bank.position.set(-61,0,-96+offset)
  bank.rotation.y=-HALF
  const {position,color,normal}=mesh.geometry.attributes
  const p=position.array.slice(),c=color.array.slice(),n=normal.array.slice()
  const y0=new Float32Array(position.count),z0=new Float32Array(position.count)
  for(const s of spans)for(let i=s.start;i<s.end;i+=3){
    y0[i/3]=top(p[i])
    z0[i/3]=back(p[i])+(s.black?.444:0)
  }
  for(const a of [position,color,normal])a.setUsage(THREE.DynamicDrawUsage)
  mesh.geometry.boundingSphere.radius+=.431
  const accidentals=[.036,.63,.767],naturals=[.759,.099,.018]

  return (dt,keys)=>{
    let change=false
    for(const span of spans){
      const {note,amount,black}=span
      const target=keys?.[note]||0
      if(amount===target)continue
      const level=amount+(target-amount)*(1-Math.exp(-dt*(target>amount?36:14)))
      span.amount=Math.abs(target-level)<.002?target:level
      const a=span.amount*(black?.114:.092),cs=cos(a),sn=sin(a)
      const hue=black?accidentals:naturals
      for(let i=span.start;i<span.end;i+=3){
        const j=i/3,y=p[i+1]-y0[j],z=p[i+2]-z0[j]
        position.array[i+1]=y0[j]+cs*y-sn*z
        position.array[i+2]=z0[j]+sn*y+cs*z
        normal.array[i+1]=cs*n[i+1]-sn*n[i+2]
        normal.array[i+2]=sn*n[i+1]+cs*n[i+2]
        for(let k=0;k<3;k++)
          color.array[i+k]=c[i+k]+span.amount*(hue[k]-c[i+k]*.889)
      }
      change=true
    }
    if(change)position.needsUpdate=normal.needsUpdate=color.needsUpdate=true
  }
}
