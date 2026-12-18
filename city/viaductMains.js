import { TAU, cos, sin } from './draft.js'

const coal=0x151925,copper=0x8c4834,brass=0xb97b44,oxide=0x2b555b
const signs=[-1,1]

// Two services follow the arch's blue tile bands. The smaller return
// bends with the feed, so the gap between them stays open at the corner.
// At the transverse ribs their sockets disappear into the rolled flange.
export function mains(d,{point,heading,half,spring,crown,lead,bends,step,radius,length}){
  const stations=[.526,lead]
  for(let i=2;i<bends-2;i+=2)stations.push(lead+radius*i*step)
  stations.push(length-.717)
  const service=(dir,feed)=>{
    const angle=feed?.692:.797
    const w=half*sin(angle),h=spring+crown*cos(angle)
    const nx=sin(angle)/half,ny=cos(angle)/crown
    const k=.101/Math.hypot(nx,ny)
    const x=dir*(w-nx*k),y=h-ny*k
    const r=feed?.051:.041,base=feed?copper:oxide
    // The tube is rolled as one sheet. There are no capped joins in
    // the bend or bright seams between two straight pieces of pipe.
    const outline=(s,j)=>{
      const a=TAU*(j+.5)/6
      return point(s,x+r*cos(a),y+r*sin(a))
    }
    for(let i=1;i<stations.length;i++){
      const s=stations[i-1],t=stations[i]
      for(let j=0;j<6;j++){
        const material=j===4?(feed?brass:copper):j===1?coal:base
        d.face([outline(s,j),outline(t,j),outline(t,j+1),outline(s,j+1)],material,'metal')
      }
    }
    for(let i=0;i<6;i++){
      const u=length*(i+.5)/6
      d.at(...point(u,x,y),heading(u),()=>{
        d.rod([0,0,-.073],[0,0,.073],r+.014,coal,'metal',7)
        for(const z of [-.052,.052])d.rod([0,0,z-.016],[0,0,z+.016],r+.019,brass,'metal',7)
      })
    }
    return [x,y]
  }
  for(const dir of signs){
    const [x,y]=service(dir,true),[u,h]=service(dir,false)
    for(let i=0;i<6;i++){
      const s=length*(i+.5)/6
      const p=(w,b)=>point(s,w,b)
      d.rod(p(x,y),p(u,h),.041,copper,'metal',4)
      d.rod(p(x,y),p(x+dir*.021,y+.146),.039,coal,'metal',5)
      d.rod(p(u,h),p(u+dir*.052,h+.153),.039,coal,'metal',5)
    }
  }
}
