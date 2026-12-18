import * as THREE from 'three'
import { waterLevel } from '../city/river.js'

// One texel per 12.5 cm along the straight reach. The values are distances,
// in 64ths of a metre, to the actual cuts of the river through the scenery.
// The second cut includes cast shadows beneath the overhangs of the wharves.
const W=1024,H=3072,X=208,Z=-192
export const soundings=/* glsl */ `
  uniform sampler2D soundings;
  float bankDistance(vec2 q){
    vec2 uv=(q-vec2(${X}.,${Z}.))/vec2(${W/8}.,${H/8}.);
    float d=texture2D(soundings,uv).r;
    return mix(3.984375,d*3.984375,1.-smoothstep(179.,191.,abs(q.y)));
  }
`

export function chart(root) {
  const grid=new Uint8Array(W*H).fill(255)
  const tiles=new Uint32Array((H>>5)+2)
  // Stamp a narrow band of exact segment distances. Cover either a steep
  // or a shallow segment in linear time, including the rounded ends.
  function draw(x,z,u,v,bias){
    x=(x-X)*8-.5
    z=(z-Z)*8-.5
    u=(u-X)*8-.5
    v=(v-Z)*8-.5
    const dx=u-x,dz=v-z,dd=dx*dx+dz*dz
    const swap=Math.abs(dx)<Math.abs(dz)
    const m=swap?z:x,n=swap?v:u
    const slope=(swap?dx:dz)/((n-m)||1.)
    const first=Math.max(0,Math.floor(Math.min(m,n))-1)
    const last=Math.min((swap?H:W)-1,Math.ceil(Math.max(m,n))+1)
    for(let i=first;i<=last;i++){
      const minor=Math.round((swap?x:z)+(i-m)*slope)
      for(let j=minor-2;j<=minor+2;j++){
        if(j<0||j>=(swap?W:H))continue
        const px=swap?j:i,pz=swap?i:j
        const at=pz*W+px
        if(grid[at]<=bias)continue
        const a=px-x,b=pz-z
        const t=Math.min(1,Math.max(0,(a*dx+b*dz)/(dd||1)))
        const e=a-t*dx,f=b-t*dz
        const d=bias+Math.round(8*Math.sqrt(e*e+f*f))
        if(d<grid[at]){
          grid[at]=d
          tiles[1+(pz>>5)]|=1<<(px>>5)
        }
      }
    }
  }
  function visit(mesh){
    // Moving hulls get their own wake. The Sounding lives in a vertex
    // shader and its emergence is handled in the refraction pass.
    if(mesh.userData.sounding)return
    for(const child of mesh.children)visit(child)
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.material?.transparent)return
    const g=mesh.geometry,p=g.attributes.position,m=mesh.matrixWorld.elements
    if(!g.index||!p||p.itemSize!==3||!p.array||p.normalized||m[1]||m[9]||!m[5])return
    const bounds=g.boundingSphere
    if(bounds){
      const y=m[13]+m[5]*bounds.center.y,r=bounds.radius*Math.abs(m[5])
      if(y-r>waterLevel+.29||y+r<waterLevel)return
    }
    const xyz=p.array,index=g.index.array
    const slice=(y,bias)=>{
      for(let i=0;i<index.length;i+=3){
        let a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
        const mask=(xyz[a+1]<y?1:0)|(xyz[b+1]<y?2:0)|(xyz[c+1]<y?4:0)
        if(!mask||mask===7)continue
        if(mask===2||mask===5){const s=a;a=b;b=s}
        if(mask===4||mask===3){const s=a;a=c;c=s}
        const ya=xyz[a+1],x=xyz[a],z=xyz[a+2]
        const t=(y-ya)/(xyz[b+1]-ya),s=(y-ya)/(xyz[c+1]-ya)
        const u=x+t*(xyz[b]-x),v=z+t*(xyz[b+2]-z)
        const l=x+s*(xyz[c]-x),r=z+s*(xyz[c+2]-z)
        const ox=m[12]+m[4]*y,oz=m[14]+m[6]*y
        draw(ox+m[0]*u+m[8]*v,oz+m[2]*u+m[10]*v,ox+m[0]*l+m[8]*r,oz+m[2]*l+m[10]*r,bias)
      }
    }
    slice((waterLevel-m[13])/m[5],0)
    slice((waterLevel+.29-m[13])/m[5],19)
  }
  root.updateWorldMatrix(true,true)
  visit(root)
  // Outside the contact strip a chamfer transform is sufficient for
  // diffuse shadow falloff. Skip open water. One tile of padding in every
  // direction covers the full 4 m radius of the field.
  for(let y=1;y<H-1;y++){
    const r=1+(y>>5),t=tiles[r-1]|tiles[r]|tiles[r+1]
    let active=t|(t<<1)|(t>>>1)
    for(let x=0;active;x+=32,active>>>=1)if(active&1){
      const first=y*W+x
      const end=first+(x===W-32?31:32)
      for(let i=x?first:first+1;i<end;i++)
        grid[i]=Math.min(grid[i],grid[i-1]+8,grid[i-W]+8,grid[i-W-1]+11,grid[i-W+1]+11)
    }
  }
  for(let y=H-2;y>0;y--){
    const r=1+(y>>5),t=tiles[r-1]|tiles[r]|tiles[r+1]
    let active=t|(t<<1)|(t>>>1)
    for(let x=W-32;active;x-=32,active<<=1)if(active<0){
      const first=y*W+x
      const end=x?first:first+1
      for(let i=first+(x===W-32?30:31);i>=end;i--)
        grid[i]=Math.min(grid[i],grid[i+1]+8,grid[i+W]+8,grid[i+W-1]+11,grid[i+W+1]+11)
    }
  }
  const map=new THREE.DataTexture(grid,W,H,THREE.RedFormat)
  map.name='Rivergate • wet lines'
  map.minFilter=map.magFilter=THREE.LinearFilter
  map.needsUpdate=true
  return map
}
