import * as THREE from 'three'
import { packedBounds } from '../city/packed.js'

// Parts remain batched into the original meshes. Compact index spans
// identify which sheet, bracket or lens is moving under a given load.
const noop=()=>{}
export function capture(f,list,name,side=0) {
  if(!list)return noop
  const first=f.points.length/3,start=f.triangles.length
  return ()=>{
    const part={name,side,first,end:f.points.length/3,start,stop:f.triangles.length}
    list.push(part)
    return part
  }
}

// Packed normals for both the bent body and loose steel. No transient
// meshes or scene registrations for fittings that are already off the car.
export function normals(v,a,r) {
  r.fill(0)
  for(let i=0;i<a.length;i+=3){
    const l=a[i]*3,m=a[i+1]*3,h=a[i+2]*3
    const u=v[m]-v[l],w=v[m+1]-v[l+1],k=v[m+2]-v[l+2]
    const d=v[h]-v[l],e=v[h+1]-v[l+1],f=v[h+2]-v[l+2]
    const x=w*f-k*e,y=k*d-u*f,z=u*e-w*d
    r[l]+=x;r[l+1]+=y;r[l+2]+=z
    r[m]+=x;r[m+1]+=y;r[m+2]+=z
    r[h]+=x;r[h+1]+=y;r[h+2]+=z
  }
  for(let i=0;i<r.length;i+=3){
    const x=r[i],y=r[i+1],z=r[i+2]
    const scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
    r[i]=x*scale;r[i+1]=y*scale;r[i+2]=z*scale
  }
}

// These sheets have only position and paint. Use the same packed
// construction for the original shell and every later crease or scar.
export function sheet(form) {
  const g=new THREE.BufferGeometry()
  const p=form.points.attribute(3)
  const n=new THREE.BufferAttribute(new Float32Array(p.array.length),3)
  g.setAttribute('position',p)
  g.setAttribute('color',form.colors.attribute(3))
  g.setAttribute('normal',n)
  const faces=form.triangles
  g.setIndex(Array.isArray(faces)?faces:faces.index(p.count))
  normals(p.array,g.index.array,n.array)
  packedBounds(g)
  return g
}

// Tear a whole fitting off at its fasteners. Keep its indexed, painted
// surface for the skidding fragment, including any earlier deformation.
export function release(car,mesh,span) {
  const {first,end,start,stop,name}=span
  const g=mesh.geometry,{position:p,color}=g.attributes
  const xyz=p.array.slice(first*3,end*3)
  const rgb=color.array.slice(first*3,end*3)
  const index=g.index.array.slice(start,stop)
  // Loose plates no longer have the body shader. Collapse inactive
  // number strokes once, before sending the stamped plate down the road.
  if(name==='plate'&&g.attributes.nMark) {
    const mark=g.attributes.nMark.array
    for(let i=0;i<index.length;i++)if(mark[index[i]])index[i]=first
  }
  if(name==='head')for(let i=0;i<xyz.length;i+=3) {
    if(xyz[i+2]>2.219) {
      rgb[i]=.017;rgb[i+1]=.026;rgb[i+2]=.043
      xyz[i+2]-=Math.max(0,xyz[i+2]-2.219)*3.47
    }
  }
  let x=0,y=0,z=0
  for(let i=0;i<xyz.length;i+=3){x+=xyz[i];y+=xyz[i+1];z+=xyz[i+2]}
  const count=end-first
  x/=count;y/=count;z/=count
  for(let i=0;i<xyz.length;i+=3){xyz[i]-=x;xyz[i+1]-=y;xyz[i+2]-=z}
  for(let i=0;i<index.length;i++)index[i]-=first
  const normal=new Float32Array(xyz.length)
  normals(xyz,index,normal)
  car.loose.push({name,x,y,z,xyz,rgb,index,normals:normal})
}
