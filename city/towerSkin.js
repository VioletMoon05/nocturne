import {tint} from './draft.js'

// At 500 m a conventional depth step spans 37 cm with the .04 m near plane. A recess
// in an overlapping wing can be much thinner. Resolve its silhouette at
// construction time, while the lots still have double precision contours.
// Cutting in each wall's original UVs preserves the room grid and lights.
const EPS=1e-7

function subtract(pieces,l,b,r,t) {
  const visible=[]
  for(const part of pieces){
    const [x,y,u,v]=part
    const L=Math.max(l,x),R=Math.min(r,u),B=Math.max(b,y),T=Math.min(t,v)
    if(R-L<EPS||T-B<EPS){visible.push(part);continue}
    if(B>y+EPS)visible.push([x,y,u,B])
    if(T<v-EPS)visible.push([x,T,u,v])
    if(L>x+EPS)visible.push([x,B,L,T])
    if(R<u-EPS)visible.push([R,B,u,T])
  }
  return visible
}

// Wings built to one parapet height share a roof. Keep the first roof's
// tiles and cut later roofs back to its edge, including the diagonal hips.
// Each outside strip remains convex, so a single triangle fan suffices.
function outside(subject,mask) {
  let piece=subject
  const strips=[]
  for(let i=0;i<mask.length;i++){
    const [x,z]=mask[i],[u,v]=mask[(i+1)%mask.length]
    const a=v-z,b=x-u,inside=[],out=[]
    let p=piece[piece.length-1],f=(p[0]-x)*a+(p[1]-z)*b
    for(const q of piece){
      const g=(q[0]-x)*a+(q[1]-z)*b
      if((f>EPS&&g< -EPS)||(f< -EPS&&g>EPS)){
        const t=f/(f-g)
        const cut=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
        inside.push(cut)
        out.push(cut)
      }
      if(g<=EPS)inside.push(q)
      if(g>=-EPS)out.push(q)
      p=q;f=g
    }
    if(inside.length<3)return [subject]
    if(out.length>=3)strips.push(out)
    piece=inside
  }
  return strips
}

function roofPieces(walls,wall) {
  const [x,y,z,shape,h,,,,,,taper=1]=wall
  let pieces=null,original
  for(const other of walls){
    if(other===wall)break
    if(!other[11]||Math.abs(y+h-other[1]-other[4])>EPS)continue
    const k=other[10]??1
    if(k<=EPS)continue
    if(!pieces){
      original=shape.map(([u,v])=>[u*taper,v*taper])
      pieces=[original]
    }
    const mask=other[3].map(([u,v])=>[other[0]-x+u*k,other[2]-z+v*k])
    pieces=pieces.flatMap(p=>outside(p,mask))
    if(!pieces.length)break
  }
  return pieces?.length===1&&pieces[0]===original?null:pieces
}

function tileRoof(mesh,wall,pieces) {
  const [x,y,z,,h,c,form,seed,,,taper=1]=wall
  const top=form===11?tint(c,1):tint(0x1c2b50,.79)
  for(const polygon of pieces){
    const first=mesh.positions.length/3
    for(let j=0;j<polygon.length;j++){
      const [u,v]=polygon[j]
      mesh.vertex(x+u,y+h,z+v,u*.34/taper,v*.34/taper,top,1,1,form===11?11:12,seed)
      if(j>1)mesh.index.push(first,first+j,first+j-1)
    }
  }
}

export function buildSkin(mesh,plot,draw,roofLimit=Infinity) {
  const walls=[]
  draw({band(...args){walls.push(args)}},plot)
  for(const args of walls){
    const [x,y,z,shape,h,,,,,,taper=1]=args
    // Sloped lantern roofs have their own silhouette. All interlocking
    // office floors, pilasters and rising service wings are extrusions.
    const neighbours=taper===1?walls.filter(o=>o!==args&&o[10]===1&&
      o[1]+o[4]>y+EPS&&o[1]<y+h-EPS):[]
    const pieces=args[11]&&taper>EPS&&y+h<roofLimit?roofPieces(walls,args):null
    if(!neighbours.length&&!pieces){mesh.band(...args);continue}
    const skin=(side,colour,cols,rows,role,seed)=>{
      const [a,b]=shape[side],[e,f]=shape[(side+1)%shape.length]
      const u=e-a,v=f-b
      let parts=null
      for(const other of neighbours){
        const loop=other[3],dx=x+a-other[0],dz=z+b-other[2]
        let left=0,right=1
        for(let i=0;i<loop.length;i++){
          const [j,k]=loop[i],[m,n]=loop[(i+1)%loop.length]
          // Outward normals on the CCW plan. Clip the wall segment
          // against every half-plane including diagonal corner cuts.
          const nx=n-k,nz=j-m
          const start=(dx-j)*nx+(dz-k)*nz,delta=u*nx+v*nz
          if(Math.abs(delta)<EPS){
            if(start>EPS){right=0;break}
            // For coincident outward faces keep exactly one course.
            // Back-to-back faces are internal partitions, drop both.
            if(start>=-EPS&&nx*v-nz*u>0&&args[7]>other[7]){right=0;break}
          }else if(delta<0)left=Math.max(left,-start/delta)
          else right=Math.min(right,-start/delta)
          if(right-left<EPS)break
        }
        if(right-left<EPS)continue
        parts=subtract(parts||[[0,0,1,1]],left,(other[1]-y)/h,right,(other[1]+other[4]-y)/h)
        if(!parts.length)return true
      }
      if(!parts)return false
      const vertex=(s,t)=>mesh.vertex(x+a+s*u,y+h*t,z+b+s*v,s,t,colour,cols,rows,role,seed)
      for(const [l,lo,r,hi] of parts){
        const i=mesh.positions.length/3
        vertex(l,lo); vertex(l,hi); vertex(r,hi); vertex(r,lo)
        mesh.index.push(i,i+1,i+2,i,i+2,i+3)
      }
      return true
    }
    if(pieces){
      const sides=args.slice()
      sides[11]=false
      mesh.band(...sides,0,skin)
      tileRoof(mesh,args,pieces)
    }else mesh.band(...args,0,skin)
  }
}
