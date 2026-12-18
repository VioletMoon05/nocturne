import { BLUE } from './draft.js'
import { WALK } from './navigation.js'

// Roll the last two centimetres of each cover stone into the vertical
// face. The outside foot and the tray of the channel still follow the
// exact polygon used by the wheels and the walker's collision tests.
export function dressEdge(d,edges,inner,fall){
  const rim=[]
  const worn=d.oz>=0&&d.oz<=48&&d.ox>=-48&&d.ox<=96
  for(let i=0;i<edges.length;i++){
    const a=edges[i],b=edges[(i+1)%edges.length]
    const x=b.x-a.x,z=b.z-a.z
    const count=Math.ceil(Math.hypot(x,z)/3.18)
    for(let j=0;j<count;j++)rim.push([a.x+x*j/count,a.z+z*j/count,a.low])
  }
  const points=rim.map(([x,z,low],i)=>{
    const [px,pz]=rim[(i+rim.length-1)%rim.length]
    const [qx,qz]=rim[(i+1)%rim.length]
    const a=1/Math.hypot(x-px,z-pz),b=1/Math.hypot(qx-x,qz-z)
    const nx=(z-pz)*a+(qz-z)*b,nz=(px-x)*a+(x-qx)*b
    const grain=Math.sin(1.073*x+.339*z)*Math.sin(.411*x-1.713*z)
    const inset=(.024+.004*grain)*2/(nx*nx+nz*nz)
    if(low){
      // Keep the lip on the same radial lines as the apron. The setback
      // puts the bevel on the slope followed by tyres and shoe soles.
      const scale=1-.024/Math.max(Math.abs(x),Math.abs(z))
      const height=WALK-fall*(scale-inner)/(1-inner)
      return [[x,-.011,z],[x,WALK-fall-.01,z],[x*scale,height,z*scale]]
    }
    return [[x,-.011,z],[x,WALK-.017+.003*grain,z],[x-nx*inset,WALK,z-nz*inset]]
  })
  const centre=[0,WALK,0]
  for(let i=0;i<points.length;i++){
    const [p,a,u]=points[i],[q,b,v]=points[(i+1)%points.length]
    const [x,z,low]=rim[i],[ox,oz,next]=rim[(i+1)%rim.length]
    if(worn&&(d.oz===0?z>13:z< -13)&&!low&&!next&&Math.hypot(ox-x,oz-z)>.36){
      splitStone(d,centre,a,u,v,b,p,q)
      continue
    }
    if(low||next){
      const left=[x*inner,WALK,z*inner],right=[ox*inner,WALK,oz*inner]
      d.face([centre,right,left],BLUE,'road')
      d.face(low?[left,right,v,u]:[u,left,right,v],BLUE,'road')
    }else d.face([centre,v,u],BLUE,'road')
    d.face([a,u,v,b],BLUE,'road')
    d.face([p,a,b,q],BLUE,'road')
  }
}


// Break the exposed kerb into dressed stones. The cut retreats a few mm
// at the joint, and a missing corner uncovers a rough, slanting facet.
// Keep the walk crown flat and leave dropped crossings exactly surveyed.
function splitStone(d,centre,a,u,v,b,p,q){
  const len=Math.hypot(b[0]-a[0],b[2]-a[2])
  const n=Math.ceil(len/1.41)
  const nx=(b[2]-a[2])/len,nz=(a[0]-b[0])/len
  const at=(A,B,f,y=0,pull=0)=>[A[0]+f*(B[0]-A[0])-nx*pull,
    A[1]+f*(B[1]-A[1])-y,A[2]+f*(B[2]-A[2])-nz*pull]
  const back=u=>[u[0]*.985,WALK,u[2]*.985]
  const left=back(u),right=back(v)
  d.face([centre,right,left],BLUE,'road')
  let edge=a,foot=p,top=u,inset=left
  function span(t,drop=0,wear=0,slot=0){
    const lip=at(a,b,t,drop,slot),floor=at(p,q,t,0,slot),walk=at(u,v,t,0,wear*.17)

    const returnPoint=at(left,right,t)
    d.face([inset,returnPoint,walk,top],BLUE,'road')
    inset=returnPoint
    d.face([edge,top,walk],BLUE,'road')
    d.face([edge,walk,lip],BLUE,'road')
    d.face([foot,edge,lip,floor],BLUE,'road')
    edge=lip;foot=floor;top=walk
  }
  for(let j=0;j<n;j++){
    const r=Math.sin((d.ox+a[0])*2.038+(d.oz+a[2])*4.898+j*17.541)
    if(j){
      span(j/n-.018/len,.003,.004)
      span(j/n-.007/len,.009,.012,.011)
      span(j/n+.005/len,.014,.013,.012)
      span(j/n+.019/len,.001,.002)
    }
    if(r>-.2){
      const t=(j+.433+.216*r)/n
      span(t-.096/len)
      span(t-.031/len,.021+.017*r,.017)
      span(t+.024/len,.017,.022+.021*r)
      span(t+.069/len,.002,.006)
    }
  }
  span(1)
}
