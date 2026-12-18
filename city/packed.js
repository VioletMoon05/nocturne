import * as THREE from 'three'

// Stage repeated draft vertices in growable typed channels. Snap to the
// exact used range once when the shared mesh is finished. No live geometry
// references the staging arrays, even on browsers that lack resizable buffers.
export class Channel {
  constructor(Type=Float32Array){
    this.data=new Type(512)
    this.length=0
  }
  grow(){
    const next=new this.data.constructor(this.data.length*2)
    next.set(this.data)
    this.data=next
  }
  one(x) {
    const n=this.length
    if(n>=this.data.length)this.grow()
    this.data[n]=x
    this.length=n+1
  }
  pair(x,y) {
    const n=this.length
    if(n+2>this.data.length)this.grow()
    const a=this.data
    a[n]=x;a[n+1]=y
    this.length=n+2
  }
  triple(x,y,z) {
    const n=this.length
    if(n+3>this.data.length)this.grow()
    const a=this.data
    a[n]=x;a[n+1]=y;a[n+2]=z
    this.length=n+3
  }
  quad(x,y,z,w) {
    const n=this.length
    if(n+4>this.data.length)this.grow()
    const a=this.data
    a[n]=x;a[n+1]=y;a[n+2]=z;a[n+3]=w
    this.length=n+4
  }
  square() {
    const n=this.length
    if(n+8>this.data.length)this.grow()
    const a=this.data
    a[n]=0;a[n+1]=1;a[n+2]=1;a[n+3]=1
    a[n+4]=1;a[n+5]=0;a[n+6]=0;a[n+7]=0
    this.length=n+8
  }
  view(){return this.data.subarray(0,this.length)}
  attribute(width) {
    return new THREE.Float32BufferAttribute(this.view(),width)
  }
}

export class Triangles extends Channel {
  constructor(){super(Uint32Array)}
  // Index one triangle or the two that make up a quadrilateral.
  push(a,b,c,d,e,f) {
    const n=this.length
    if(n+6>this.data.length)this.grow()
    const v=this.data
    v[n]=a;v[n+1]=b;v[n+2]=c
    if(d===undefined)this.length=n+3
    else{
      v[n+3]=d;v[n+4]=e;v[n+5]=f
      this.length=n+6
    }
  }
  index(count){
    const Type=count>65535?THREE.Uint32BufferAttribute:THREE.Uint16BufferAttribute
    return new Type(this.view(),1)
  }
}

export class Palette {
  constructor(kind){
    this.kind=kind
    this.p=new Channel()
    this.n=new Channel()
    this.uv=new Channel()
    // Shade gradients multiply the last six channels in place. Keep the
    // intermediate in double precision until that correction is complete.
    this.color=new Channel(kind==='shade'?Float64Array:Float32Array)
    this.i=new Triangles()
  }
  // Hand-painted gradients adjust colors on the last face, before packing.
  get rgb(){return this.color.view()}
}

// Generated vertices are contiguous, non-normalized XYZ floats. Keep Three's
// exact box midpoint and maximum vertex distance for frustum and ray tests.
export function packedBounds(geometry) {
  const position=geometry.attributes.position
  const values=position?.array
  if(!(values instanceof Float32Array)||!position.isBufferAttribute||
      position.isInterleavedBufferAttribute||position.itemSize!==3||position.normalized||
      !position.count||values.length!==position.count*3||geometry.morphAttributes.position)
    return geometry.computeBoundingSphere()
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(let i=0;i<values.length;i+=3){
    const x=values[i],y=values[i+1],z=values[i+2]
    x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
    x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
  }
  const cx=(x0+x1)*.5,cy=(y0+y1)*.5,cz=(z0+z1)*.5
  let far=0
  for(let i=0;i<values.length;i+=3){
    const x=cx-values[i],y=cy-values[i+1],z=cz-values[i+2]
    far=Math.max(far,x*x+y*y+z*z)
  }
  if(!Number.isFinite(far))return geometry.computeBoundingSphere()
  if(!geometry.boundingSphere)geometry.boundingSphere=new THREE.Sphere()
  geometry.boundingSphere.center.set(cx,cy,cz)
  geometry.boundingSphere.radius=Math.sqrt(far)
}
