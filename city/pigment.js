import * as THREE from 'three'
import { tint, TAU, cos, sin } from './draft.js'

// Artist-mixed colors on actual surfaces. The panels along the window reveals,
// ceiling and fabric pick up paint from both sides without another point light.
export function pigments() {
  const paint = options => new THREE.MeshBasicMaterial({
    side:THREE.DoubleSide, vertexColors:true, toneMapped:false, ...options
  })
  const glaze = opacity => paint({transparent:true,opacity,depthWrite:false})
  const stone = file => {
    if(typeof document==='undefined' || !document.createElementNS)return paint()
    const tex = new THREE.TextureLoader().load(file)
    tex.colorSpace=THREE.SRGBColorSpace
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping
    tex.anisotropy=4
    return paint({map:tex})
  }
  return {
    paint:paint(), etched:glaze(.23), frost:glaze(.113),
    opal:stone(new URL('./opalstone.jpg',import.meta.url).href),
    slate:stone(new URL('./stone.webp',import.meta.url).href),
    gleam:paint({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
  }
}

export function patch(d,points,colors,kind='paint',uv) {
  const b=d.batch(kind), n=b.rgb.length
  d.face(points,0xffffff,kind,uv)
  if(b.rgb.length===n)return
  for(let i=0;i<points.length;i++){
    const c=tint(colors[i],1)
    for(let j=0;j<3;j++)b.rgb[n+i*3+j]=c[j]
  }
}

export function wash(d,x,y,z,w,h,c0,c1,kind='paint') {
  patch(d,[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],[c0,c0,c1,c1],kind)
}

// Broad, hand-placed ellipse under an object, horizontal on the floor or
// upright on a reflecting wall. Edge tint runs to zero in the additive pass.
export function spot(d,x,y,z,rx,ry,center,upright=false,n=24,kind='gleam',edge=0) {
  const point=(a,r)=>[x+rx*cos(a)*r,y+(upright?ry*sin(a)*r:0),z+(upright?0:ry*sin(a)*r)]
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    patch(d,[[x,y,z],point(a,1),point(b,1)],[center,edge,edge],kind)
  }
}

export function rim(d,x,y,z,r,width,color,start,end,n=20,kind='paint') {
  const arc=[]
  for(let i=0;i<=n;i++) {
    const a=start+(end-start)*i/n
    arc.push([x+r*cos(a),y,z+r*sin(a)])
  }
  d.chain(arc,width,color,kind,4)
}
