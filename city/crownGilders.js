import { TAU, sin, cos } from './draft.js'
import { wheel } from './movement.js'
import { coal, brass, copper, gold, ivory, ice, jade, side, leaf, bend, cable, circuit } from './crownWire.js'

const coral=0xfd795f, silks=0x93223a,navy=0x10162b
// The valet's bow is a double ribbon, gathered at the cathedral-cut
// brooch. Every fold has a distinct front, lining and gilt binding.
export function evening(d){
  for(const s of side){
    const corner=(t,k)=>{
      const x=.344+t*3.189
      const r=.524+1.044*t-.173*sin(3.178*t)
      const h=7.273+r*k+.16*sin(t*3.05)
      const z=1.531+.406*sin(t*3.42)+.389*sin((k+.133)*6.63)*sin(t*2.76)+.147*cos(t*5.62-k)
      return [s*(x+.081*k*k*t),h,z]
    }
    for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12
      for(let k=-8;k<8;k++){
        const t=k/8,v=t+.125,p=j=>[corner(a,j),corner(b,j)]
        const [u,w]=p(t),[x,y]=p(v)
        const c=.639+.533*sin((t+.402)*7.113)
        leaf(d,[u,w,y,x],silks,'velvet',[.65+c,1.631+c,1.373+c,.817+c])
        if(j===11){
          const r=w=>[w[0]+s*.096,w[1],w[2]-.662]
          d.face(s===1?[w,r(w),r(y),y]:[w,y,r(y),r(w)],0x3a0d24,'velvet')
          d.rod(w,y,.041,gold,'diffuser',6)
        }
      }
      for(const t of [-1,1]){
        const A=corner(a,t),B=corner(b,t),p=v=>[v[0],v[1],.436]
        const f=[A,B,p(B),p(A)]
        d.face(s*t>0?f:f.reverse(),copper,'metal')
        d.rod(A,B,.049,brass,'metal',6)
        const rib=t*.937
        d.rod(corner(a,rib),corner(b,rib),.029,coral,'diffuser',5)
      }
    }
    const a=[s*.22,7.303,.933],b=[s*2.567,9.515,.601],c=[s*1.719,10.892,.619],p=[s*.155,8.241,1.371]
    leaf(d,[a,b,c,p],0xffdeb4,'diffuser',[.171,.473,.922,.318])
    d.chain([a,b,c,p],.057,brass,'metal',6)
    const f=[s*1.426,7.102,.926],g=[s*4.874,10.186,.694],n=[s*3.129,10.651,.412]
    leaf(d,[f,g,n],0x7f2b3d,'velvet',[.413,1.344,2.684])
    d.chain([f,g,n],.066,gold,'diffuser',5)
    for(let j=0;j<6;j++){
      const t=6.056+j*.314,u=3.876+j*.164,l=6.652-j*.808
      d.block(s*(u+l*.5),t,.481,l,.182,.883,copper,'metal',.057)
      d.panel(s*(u+l*.5),t+.063,.933,l-.156,.048,j%2?coral:gold,'diffuser')
      d.ball(s*(u+l),t+.094,.904,.071,.073,.063,ivory,'diffuser',6)
    }
    d.rod([s*3.313,6.212,1.336],[s*3.313,5.663,.048],.074,brass,'metal',7)
  }
  d.block(0,6.411,1.361,1.094,1.742,.962,navy,'enamel',.189)
  d.block(0,6.447,1.68,.949,1.663,.484,brass,'metal',.178)
  for(let i=0;i<8;i++){
    const point=(a,r,z)=>[r*.449*cos(a),7.265+.774*r*sin(a),z]
    const a=i*TAU/8
    d.face([[0,7.265,2.223],point(a,1,1.937),point(a+TAU/8,1,1.937)],i%2?ivory:coral,'diffuser')
  }
  // Tiny pearl-ended brass pins lie in the gathered silk.
  for(const s of side){
    const A=[1.991*s,7.016,2.27],B=[2.636*s,7.813,2.209]
    d.rod(A,B,.041,brass,'metal',6)
    d.ball(...B,.097,.101,.098,ivory,'diffuser',7)
  }
}

// Arcadia's book is inset into the two arches, with a stiff gilded
// binding under five independently curled pairs of leaves.
export function folio(d){
  for(let k=0;k<5;k++)for(const s of side){
    const p=(t,height)=>{
      const a=(4.119-.167*k)*t
      const h=6.475+.141*k+(.867+.071*k)*sin(2.47*t)+.14*t
      return [s*a,h+height*(1.536+.193*t),.918-.24*sin(t*2.771)+.109*k-.351*height]
    }
    for(let i=0;i<10;i++){
      const t=i*.1,u=(i+1)*.1
      const a=p(t,0),b=p(u,0)
      const target=k<1?0x286457:k===4?0xffce91:0xe69255
      leaf(d,[a,b,p(u,1),p(t,1)],target,k===0?'enamel':'diffuser',[.419,.712,.781,.624])
      d.rod(a,b,k===0?.081:.029,k===0?gold:ivory,k===0?'metal':'diffuser',5)
      if(k===4){
        for(let j=0;j<4;j++){
          if(i===0||i===9||i===8&&j===1)continue
          d.rod(p(t,.213+.143*j),p(u,.213+.143*j),j===3?.027:.016,copper,'metal',5)
        }
        d.rod(p(t,1),p(u,1),.047,gold,'metal',6)
      }
    }
    d.rod(p(1,0),p(1,1),.039,brass,'metal',6)
  }
  for(const t of side){
    d.rod([0,6.494,1.607],[t*4.287,5.651,.155],.076,brass,'metal',7)
    d.column(5.166*t,5.668,.774,.147,4.71,brass,'metal',.077,7)
    d.column(5.166*t,6.893,.774,.261,2.773,0xffc579,'diffuser',.172,8)
    for(const y of [6.786,9.621]){
      d.column(5.166*t,y,.774,.317,.189,copper,'metal',.297,8)
      d.ball(5.166*t,y+.087,1.061,.083,.084,.076,ice,'diffuser',6)
      d.rod([5.166*t,y,.744],[5.166*t,y,-.048],.152,copper,'metal',7)
    }
  }
  // Rachis and individually cut barbs. The tip turns along a shallow
  // convex curve so it never disappears into the building seen obliquely.
  const quill=(t,q)=>{
    const x=-1.071+4.868*t-.79*t*t
    const h=7.013+5.018*t
    const z=1.689-.594*t+.139*sin(t*4.745)
    return [x-q*.88,h+q*.517,z-.337*Math.abs(q)]
  }
  for(let j=0;j<19;j++){
    const a=j/19,b=(j+1)/19
    const p=quill(a,0),q=quill(b,0)
    d.rod(p,q,.046,ivory,'diffuser',6)
    if(j<4)continue
    for(const s of side){
      const w=.912*Math.max(.004,sin((a-.154)*Math.PI/.846))**.623
      const u=quill(a+.064,w*s*.576),v=quill(b+.038,w*s),r=quill(b+.071,w*s*.188)
      leaf(d,[p,u,v,r],s<0?0x449f88:0x85d5bf,'diffuser',[.29,.811,1.24,.64])
      d.rod(u,v,.018,gold,'metal',5)
    }
  }
}

// Atlas's navigation rose follows the bearing of the westward liner.
// Four raised spokes sit over the counter-rotated bronze gimbal.
export function chart(d){
  const y=8.734
  wheel(d,0,y,.912,2.936,1.151,coal,'enamel',40)
  wheel(d,0,y,.972,2.618,.095,0x124054,'diffuser',40)
  cable(d,0,y,1.072,2.817,2.817,0,TAU,.084,brass,'metal',40)
  for(const [i,rad] of [1.874,2.196,2.519].entries()){
    cable(d,0,y,1.086,rad,rad,0,TAU,.034,i===2?ice:gold,'diffuser',36)
  }
  for(let j=0;j<48;j++){
    const a=j*TAU/48
    const p=(r,z)=>[sin(a)*r,y+cos(a)*r,z]
    d.rod(p(2.326,1.113),p(2.547,1.113),.026,gold,'metal',5)
    if(j%3===0){
      const t=[0,y,1.789],length=j%12===0?2.694:j%6===0?2.101:1.364
      const tip=p(length,1.216)
      for(const s of side){
        const v=.748,q=[sin(a+s*.247)*v,y+cos(a+s*.247)*v,1.239]
        leaf(d,[t,q,tip],j===0?s===1?coral:0xa32424:s===1?gold:0x286379,'diffuser',[.821,.53,1.26])
      }
    }
  }
  d.ball(0,y,1.817,.293,.299,.224,gold,'metal',10)
  for(const s of side){
    for(let j=0;j<4;j++){
      const q=Array.from({length:26},(_,i)=>{
        const t=i/25
        return [s*(2.686+7.292*t),y-.634+.354*j+.443*sin(8.467*t)-.548*t,.932+.036*j]
      })
      bend(d,q,.058,j%2?0x447d84:jade,'enamel')
      bend(d,q.map(([x,y,z])=>[x,y+.043,z+.052]),.021,j===3?ivory:ice,'diffuser',5)
      for(const i of [3,11,19,25]){
        const [x,y,z]=q[i]
        d.rod([x,y,z],[x,y,-.052],.057,copper,'metal',6)
      }
    }
    for(let i=0;i<8;i++){
      const a=i*.273
      circuit(d,'jazz',a,()=>wheel(d,s*(3.153+i*.414),6.331,.714,.053,.088,ivory,'lamp',8))
    }
  }
}
