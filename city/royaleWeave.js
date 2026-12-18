import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { uv } from './royalePrint.js'

export function paving(d,id,x,y,z,w,h,c){
  const a=w*.5,b=h*.5
  d.face([[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]],c,'royaleInlay',uv(id))
}

export function roundel(d,key,x,y,z,r,col,ceiling=false){
  const [[a,b],,[u,v]]=uv(key),rim=[],skin=[]
  for(let i=0;i<36;i++){
    const t=TAU*i/36,x0=cos(t),y0=sin(t)
    rim.push([x+x0*r,y,z+y0*r*(ceiling?1:-1)])
    skin.push([a+.5*(1+x0)*(u-a),b+.5*(1+y0)*(v-b)])
  }
  d.face(rim,col,'royaleInlay',skin)
}

// Dye the nap in place. Tile corners use the same light on both sides
// of a seam. Each bay has a bright centre and shaded edges under the rope.
export function runner(d,x,z,y,w,h,nx,nz,color,light=.58) {
  const dw=w/nx,dh=h/nz,pattern=uv('brocade')
  const corner=(i,j)=>[x-w*.5+i*dw,y,z+h*.5-j*dh]
  const ink=(i,j)=>tint(color,light*(.499+.581*sin(TAU*.5*i/nx))*(.611+.51*sin(TAU*.5*j/nz)))
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const grid=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]
    paint(d,grid.map(([a,b])=>corner(a,b)),grid.map(([a,b])=>ink(a,b)),'royaleInlay',pattern)
  }
}

// A single brass spring follows the arch in the glass. Backing, brass
// return and lip have different radii to read as a recessed picture.
export function fanlight(d,x,y,z,rx,ry,col) {
  const [[l,b],,[r,t]]=uv('dawn')
  const centre=[x,y,z],origin=[(l+r)*.5,b+.063*(t-b)]
  const angle=i=>Math.PI*i/24
  const p=(i,h,k)=>[x+cos(angle(i))*rx*h,y+sin(angle(i))*ry*h,z+k]
  const tex=i=>[origin[0]+cos(angle(i))*(r-l)*.497,origin[1]+sin(angle(i))*(t-b)*.864]
  for(let i=0;i<24;i++){
    d.face([centre,p(i,1,0),p(i+1,1,0)],col,'royaleInlay',[origin,tex(i),tex(i+1)])
    for(const [a,m,u,n,c]of [[.976,.009,1.012,.055,0x633736],[1.012,.055,1.046,.054,0xe99957],[1.046,.054,1.09,0,0x422636]]){
      d.face([p(i,a,m),p(i,u,n),p(i+1,u,n),p(i+1,a,m)],c,'metal')
    }
  }
}
