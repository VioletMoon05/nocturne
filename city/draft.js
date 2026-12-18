import { Palette, packedBounds } from './packed.js'
import * as THREE from 'three'

export const TAU = 2 * Math.PI
export const HALF = Math.PI / 2
export const cos = Math.cos, sin = Math.sin
export const BLACK = 0x030811
export const BLUE = 0x111c35
export const COBALT = 0x354676
export const BRONZE = 0x6f4140
export const BRASS = 0xc98761
export const LIGHT = 0xffdfaa
export const CREAM = 0xfff2d2
export const WINE = 0x510f24

export function random(seed) {
  return () => {
    let t = seed += 0x6d2b79f5
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const colors = new Map()
function rgb(color) {
  if (typeof color !== 'number') return color
  let result=colors.get(color)
  if (!result) {
    result=new THREE.Color(color).toArray()
    colors.set(color,result)
  }
  return result
}
export function tint(c,n) {
  const [r,g,b] = rgb(c)
  return [r*n,g*n,b*n]
}

export function rectangle(w,d,cut=0) {
  w*=.5
  d*=.5
  if (cut <= 0) return [[-w,-d],[w,-d],[w,d],[-w,d]]
  const c=Math.min(cut,w*.99,d*.99)
  return [[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]]
}

export function oval(rx, rz=rx, n=16, start=0) {
  const p=[]
  for (let i=0; i<n; i++) p.push([rx*cos(start+TAU*i/n), rz*sin(start+TAU*i/n)])
  return p
}

export function rounded(w,d,r,steps=5) {
  const p=[]
  for (let j=0; j<4; j++) {
    const x = (j===0 || j===3 ? 1 : -1)*(w/2-r)
    const z = (j===0 || j===1 ? 1 : -1)*(d/2-r)
    for (let i=0; i<=steps; i++) {
      const a = HALF*(j+i/steps)
      p.push([x+r*cos(a),z+r*sin(a)])
    }
  }
  return p
}

const X=new THREE.Vector3()
const Y=new THREE.Vector3()
const normal=new THREE.Vector3()
const geomCache=new Map()
const rims=new Map()
function ballGeo(seg) {
  if (!geomCache.has(seg)) {
    const g=new THREE.SphereGeometry(1,seg,Math.ceil(seg*.64))
    geomCache.set(seg,{p:g.attributes.position,n:g.attributes.normal,idx:g.index.array})
  }
  return geomCache.get(seg)
}

// Each static room or district goes to one indexed draw per finish, irrespective
// of the number of moldings, bottle caps and other individually modeled parts.
export class Draft {
  constructor(materials, name) {
    this.materials=materials
    this.name=name
    this.data=new Map()
    this.ox=0; this.oy=0; this.oz=0
    this.c=1; this.s=0
  }
  at(x,y,z,angle,draw) {
    const {ox,oy,oz,c,s}=this
    this.ox=ox+c*x+s*z
    this.oy=oy+y
    this.oz=oz+c*z-s*x
    this.c=c*cos(angle)-s*sin(angle)
    this.s=c*sin(angle)+s*cos(angle)
    draw(this)
    this.ox=ox; this.oy=oy; this.oz=oz; this.c=c; this.s=s
  }
  world(x,y,z) {
    return [this.ox+x*this.c+z*this.s, this.oy+y, this.oz+z*this.c-x*this.s]
  }
  batch(kind) {
    let batch=this.data.get(kind)
    if (batch) return batch
    batch=new Palette(kind)
    this.data.set(kind,batch)
    return batch
  }
  vertex(batch,x,y,z,nx,ny,nz,color,u,v) {
    const a=this.c*nx+this.s*nz, b=this.c*nz-this.s*nx
    batch.p.triple(this.ox+this.c*x+this.s*z,this.oy+y,this.oz+this.c*z-this.s*x)
    batch.n.triple(a,ny,b)
    batch.uv.pair(u,v)
    batch.color.triple(color[0],color[1],color[2])
  }
  face(points,color,kind='stone',uv) {
    const batch = this.batch(kind)
    const base = batch.p.length/3
    const a=points[0], b=points[1], c=points[points.length-1]
    X.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    Y.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
    normal.crossVectors(X,Y).normalize()
    if (normal.lengthSq()<.001) return
    const {x:nx,y:ny,z:nz}=normal
    const wx=this.c*nx+this.s*nz, wz=this.c*nz-this.s*nx
    const m = (kind==='stone' || kind==='metal' || kind==='velvet') ?
      .66+.29*ny+.23*wz-.22*wx : 1
    const col=tint(color,m)
    for (let i=0; i<points.length; i++) {
      const point=points[i],x=point[0],y=point[1],z=point[2]
      const u=uv ? uv[i][0] : (Math.abs(nx)>.68 ? z : x)*.48
      const v=uv ? uv[i][1] : (Math.abs(ny)>.68 ? z : y)*.48
      // Separate cuts of stone on adjacent repeated bays. Use the local
      // rigid frame so joints in the same architectural unit still match.
      if (!uv && (kind==='marble'||kind==='stone'||kind==='metal'||kind==='enamel'||kind==='canvas')) {
        this.vertex(batch,x,y,z,nx,ny,nz,col,u+.394*this.ox+.167*this.oz,v+.211*this.oz+.133*this.ox+.48*this.oy)
      } else this.vertex(batch,x,y,z,nx,ny,nz,col,u,v)
      if (i>1) batch.i.push(base,base+i-1,base+i)
    }
  }
  // Dimensions are bottom-referenced in y and centered in x,z throughout.
  block(x,y,z,w,h,d,col,kind='stone',cut=0) {
    this.solid(x,y,z,rectangle(w,d,cut),h,col,kind)
  }
  solid(x,y,z,shape,h,col,kind='stone',topScale=1,caps=true) {
    const lo=shape.map(([a,b])=>[x+a,y,z+b])
    const hi=shape.map(([a,b])=>[x+a*topScale,y+h,z+b*topScale])
    for (let i=0; i<lo.length; i++) {
      const j=(i+1)%lo.length
      const f=topScale>0 ? [lo[i],hi[i],hi[j],lo[j]] : [lo[i],hi[i],lo[j]]
      this.face(f,col,kind)
    }
    if (caps) {
      if (topScale>0) this.face(hi.reverse(),col,kind)
      this.face(lo,col,kind)
    }
  }
  column(x,y,z,r,h,col,kind='stone',rt=r,n=12,start=0,caps=true) {
    this.solid(x,y,z,oval(r,r,n,start),h,col,kind,rt/r,caps)
  }
  disc(x,y,z,rx,rz,col,kind='stone',n=24) {
    this.face(oval(rx,rz,n).reverse().map(([a,b])=>[x+a,y,z+b]),col,kind)
  }
  ball(x,y,z,rx,ry,rz,color,kind='stone',seg=10) {
    const {p,n,idx}=ballGeo(seg)
    const batch=this.batch(kind)
    const base=batch.p.length/3
    const col=rgb(color)
    for (let i=0;i<p.count;i++) {
      const dx=p.getX(i), dy=p.getY(i), dz=p.getZ(i)
      const a=n.getX(i)/rx, b=n.getY(i)/ry, c=n.getZ(i)/rz
      const inv=1/Math.hypot(a,b,c)
      this.vertex(batch,x+dx*rx,y+dy*ry,z+dz*rz,a*inv,b*inv,c*inv,col,dx,dy)
    }
    for (let i=0;i<idx.length;i+=3) batch.i.push(base+idx[i],base+idx[i+1],base+idx[i+2])
  }
  rod(from,to,r,color,kind='metal',n=6,rt=r,caps=false) {
    const [x,y,z]=from
    const [u,v,w]=to
    const main=X.set(u-x,v-y,w-z)
    const length=main.length()
    if(length<1e-7)return
    main.multiplyScalar(1/length)
    const axis=Math.abs(main.y)>.95?Y.set(1,0,0):Y.set(0,1,0)
    axis.cross(main).normalize()
    const cross=normal.crossVectors(axis,main)
    const batch=this.batch(kind)
    const base=batch.p.length/3
    const col=rgb(color)
    let rim=rims.get(n)
    if(!rim){
      // Every strut in a railing uses the same radial samples. Preserve
      // the unrounded angles for the texture coordinates as well.
      rim=[]
      for(let i=0;i<n;i++){
        const a=TAU*i/n
        rim.push(a,cos(a),sin(a))
      }
      rims.set(n,rim)
    }
    // A 3 cm baluster and a 3 m column should carry the same size pits.
    // Split the wrap at the back: reusing vertex 0 there used to squeeze
    // the whole texture, mirrored, across just the last facet.
    const mapped=this.materials?.[kind]?.userData?.veins?.isTexture
    const offset=mapped ? .48*(x+this.ox)+.31*(z+this.oz) : 0
    const rise=mapped ? .48*(y+this.oy)+.127*(z+this.oz) : 0
    const repeat=.24*(r+rt)
    const slope=mapped ? (r-rt)/length : 0
    const inv=slope ? 1/Math.sqrt(1+slope*slope) : 1
    for (let i=0;i<(mapped?n+1:n);i++) {
      const m=i===n?0:3*i
      const a=i===n?TAU:rim[m],c=rim[m+1],s=rim[m+2]
      const dx=axis.x*c+cross.x*s
      const dy=axis.y*c+cross.y*s
      const dz=axis.z*c+cross.z*s
      const nx=(dx+main.x*slope)*inv,ny=(dy+main.y*slope)*inv,nz=(dz+main.z*slope)*inv
      const t=mapped ? offset+a*repeat : a
      this.vertex(batch,x+dx*r,y+dy*r,z+dz*r,nx,ny,nz,col,t,rise)
      this.vertex(batch,u+dx*rt,v+dy*rt,w+dz*rt,nx,ny,nz,col,t,rise+(mapped ? .48*length : 1))
      if(i===n)break
      const k=base+i*2, j=mapped?k+2:base+((i+1)%n)*2
      batch.i.push(k,k+1,j+1,k,j+1,j)
      if (caps&&!mapped&&i>1)batch.i.push(base,k-2,k,base+1,k+1,k-1)
    }
    // Flat end plates have a different normal and a planar texture.
    if(mapped&&caps){
      const first=batch.p.length/3
      for(let i=0;i<n;i++){
        const c=rim[3*i+1],s=rim[3*i+2]
        const dx=axis.x*c+cross.x*s,dy=axis.y*c+cross.y*s,dz=axis.z*c+cross.z*s
        this.vertex(batch,x+dx*r,y+dy*r,z+dz*r,-main.x,-main.y,-main.z,col,offset+c*r*.48,rise+s*r*.48)
        this.vertex(batch,u+dx*rt,v+dy*rt,w+dz*rt,main.x,main.y,main.z,col,offset+c*rt*.48,rise+s*rt*.48)
        const k=first+i*2
        if(i>1)batch.i.push(first,k-2,k,first+1,k+1,k-1)
      }
    }
  }
  chain(points,r,color,kind='metal',n=5) {
    for (let i=1;i<points.length;i++) this.rod(points[i-1],points[i],r,color,kind,n)
  }
  // In elevation, e.g. bezel of a vertical instrument or a sign face.
  bezel(x,y,z,r,thick,color,kind='metal',n=20) {
    const points=oval(r,r,n).map(([a,b])=>[x+a,y+b,z])
    points.push(points[0])
    this.chain(points,thick,color,kind,5)
  }
  ring(x,y,z,r,thick,color,kind='metal',n=20) {
    const points=oval(r,r,n).map(([a,b])=>[x+a,y,z+b])
    points.push(points[0])
    this.chain(points,thick,color,kind,4)
  }
  panel(x,y,z,w,h,col,kind='stone',uv) {
    this.face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],col,kind,uv)
  }
  finish(parent) {
    const group=new THREE.Group()
    group.name=this.name
    for (const batch of this.data.values()) {
      if (!batch.i.length) continue
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',batch.p.attribute(3))
      g.setAttribute('normal',batch.n.attribute(3))
      g.setAttribute('uv',batch.uv.attribute(2))
      g.setAttribute('color',batch.color.attribute(3))
      g.setIndex(batch.i.index(batch.p.length/3))
      const m=this.materials[batch.kind]
      if (!m) throw new Error('Unknown surface '+batch.kind)
      const mesh=new THREE.Mesh(g,m)
      mesh.name=this.name+' • '+batch.kind
      packedBounds(g)
      group.add(mesh)
    }
    this.data.clear()
    parent.add(group)
    return group
  }
}
