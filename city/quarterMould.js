import { Vector3 } from 'three'
import { TAU, tint } from './draft.js'

// One quarter of a continuous square moulding, laid up at local +Z.
// Adjacent lengths meet at 45 degrees with shared edges only. Closing
// each length with separate caps leaves two faces in the same plane.
export function mitre(d,z,y,h,w,c,mat='metal'){
  const a=z-w*.5,b=z+w*.5
  const ll=[-a,y,a],lr=[a,y,a],ul=[-a,y+h,a],ur=[a,y+h,a]
  const fl=[-b,y,b],fr=[b,y,b],tl=[-b,y+h,b],tr=[b,y+h,b]
  d.face([fl,fr,tr,tl],c,mat)
  d.face([lr,ll,ul,ur],c,mat)
  d.face([tl,tr,ur,ul],c,mat)
  d.face([ll,lr,fr,fl],c,mat)
}

// The bent tube follows a sequence of stations. Transport its radial
// frame and running texture coordinate through the bend, so the brass
// has no hard breaks in the reflected light between straight sections.
export function sweep(d,points,r,color,kind='metal',sides=6){
  const b=d.batch(kind),col=tint(color,1),p=points.map(v=>new Vector3(...v))
  const tangent=new Vector3(),normal=new Vector3(),side=new Vector3(),radial=new Vector3()
  const u=.48*(p[0].x+d.ox)+.31*(p[0].z+d.oz),v=.48*(p[0].y+d.oy)+.127*(p[0].z+d.oz)
  let length=0
  for(let i=0;i<p.length;i++){
    const pt=p[i],base=b.p.length/3
    tangent.subVectors(p[i+1]||pt,p[i-1]||pt).normalize()
    if(i===0){
      if(Math.abs(tangent.y)>.88)normal.set(1,0,0)
      else normal.set(0,1,0)
    }else length+=pt.distanceTo(p[i-1])
    normal.addScaledVector(tangent,-tangent.dot(normal)).normalize()
    side.crossVectors(normal,tangent)
    for(let j=0;j<=sides;j++){
      const a=j*TAU/sides
      radial.copy(normal).multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a))
      const {x,y,z}=radial
      d.vertex(b,pt.x+r*x,pt.y+r*y,pt.z+r*z,x,y,z,col,u+a*r*.48,v+length*.48)
      if(i&&j){
        const k=base+j,m=k-sides-1
        b.i.push(m-1,k-1,k,m-1,k,m)
      }
    }
  }
}

// Extrude one continuous bead along an elliptic transom. A chain of short
// cylinders leaves tiny wedges of overlapping metal at the bends, with
// a different grain and lighting on each wedge. Each station here shares
// its normals, ring of vertices and measured texture distance with the next.
export function arch(d,x,y,z,w,h,steps,r,color,kind='metal',sides=6,full=false){
  const b=d.batch(kind),col=tint(color,1),sweep=full?TAU:Math.PI
  const shift=.48*(x+d.ox)+.31*(z+d.oz),rise=.48*(y+d.oy)+.127*(z+d.oz)
  const ring=Array.from({length:sides+1},(_,j)=>{
    const a=j*TAU/sides
    return [Math.cos(a),Math.sin(a),a*r*.48]
  })
  let length=0,lx=x+w,ly=y
  for(let i=0;i<=steps;i++){
    const a=sweep*i/steps,dx=Math.cos(a),dy=Math.sin(a)
    const px=x+w*dx,py=y+h*dy,inv=1/Math.hypot(h*dx,w*dy)
    const nx=h*dx*inv,ny=w*dy*inv,base=b.p.length/3
    length+=Math.hypot(px-lx,py-ly)
    lx=px;ly=py
    for(let j=0;j<=sides;j++){
      const [c,s,u]=ring[j]
      d.vertex(b,px+r*nx*c,py+r*ny*c,z+r*s,nx*c,ny*c,s,col,shift+u,rise+length*.48)
      if(i&&j){
        const k=base+j,v=k-sides-1
        b.i.push(v-1,k-1,k,v-1,k,v)
      }
    }
  }
}
