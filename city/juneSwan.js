import { TAU, sin, cos, tint } from './draft.js'
import { enamel, aureole } from './opalGlass.js'

const ink=0x110f21,bronze=0x925338,honey=0xfeb967,white=0xffedb3,lead=0x161329
const both=[-1,1]

// A pair of verre églomisé panels at opposite ends of the café. The arched
// leadwork, swans and lily leaves sit at successive depths in the recess.
export function lake(d,side){
  const dawn=side>0
  const sky=dawn?0xb44d39:0x1c4b71,water=dawn?0x602538:0x113356
  const border=dawn?0xffac63:0x56c2da,light=dawn?0xffdf96:0xa1efff
  const plum=dawn?0x371c34:0x13112c
  const lift=.822,top=3.592,r=1.185
  const point=(x,y,z)=>[side*x,y,z]
  const round=(x,y,z,w,h,c,m,n=24)=>{
    const p=i=>point(x+w*cos(i*TAU/n),y+h*sin(i*TAU/n),z)
    for(let j=0;j<n;j++)enamel(d,[p(j),p(j+1),point(x,y,z+.003)],[c,tint(c,.874),m])
  }
  const leaf=(x,y,X,Y,z,w,a,b,c)=>{
    const dx=X-x,dy=Y-y,q=w/Math.hypot(dx,dy)
    const p=point(x,y,z),tip=point(X,Y,z),mid=point(x+dx*.556,y+dy*.556,z+.006)
    for(const u of both){
      const k=point(x+dx*.49+dy*q*u,y+dy*.49-dx*q*u,z)
      const edge=u<0?a:b
      enamel(d,[p,k,mid],[lead,edge,c])
      enamel(d,[mid,k,tip],[c,edge,light])
    }
  }
  const arc=(i,q,z)=>point(q*sin((i/36-.5)*Math.PI),top+q*cos((i/36-.5)*Math.PI),z)
  for(let j=0;j<36;j++){
    const a=arc(j,r,.059),b=arc(j+1,r,.059)
    const high=j%3===0?light:border
    enamel(d,[point(0,top,.065),a,b],[high,sky,j%2?plum:ink])
    enamel(d,[arc(j,r,.074),arc(j+1,r,.074),arc(j+1,1.216,.074),arc(j,1.216,.074)],
      [bronze,light,ink,honey])
    if(j%3===0)d.rod(arc(j,.454,.067),arc(j,r,.067),.011,bronze,'metal',5)
    if(j%3===1){
      const [x,y]=arc(j+.5,.661,0),[X,Y]=arc(j+.5,1.139,0)
      leaf(side*x,y,side*X,Y,.074,.052,sky,bronze,light)
    }
  }
  for(let i=-8;i<=8;i++){
    const x=.139*i,t=tint(sky,.978+.142*cos(i*3.92))
    enamel(d,[point(x-.066,1.49,.055),point(x+.066,1.49,.055),point(x+.066,top,.055),point(x-.066,top,.055)],
      [water,plum,t,i%2?border:t])
  }
  round(0,3.452,.078,.547,.547,bronze,white)
  round(0,3.452,.083,.521,.521,ink,light)
  round(0,3.452,.089,.503,.503,border,light)
  for(let j=0;j<10;j++){
    const y=lift+.071*j
    enamel(d,[point(-r,y,.058),point(r,y,.058),point(r,y+.063,.058),point(-r,y+.063,.058)],
      [ink,plum,water,j%3?sky:water])
    const x=.411*cos(j*3.915),w=.362-.012*j
    leaf(x-w,y+.016,x+w,y+.036,.071,.028,water,border,light)
  }
  const plumage=dawn?0x291832:0xffefbe,rim=dawn?0xdd7953:0x62b8bd
  round(-.069,1.828,.082,.729,.344,plumage,rim)
  // The curved throat follows a sequence of cross sections. Gold leaf is
  // tucked under its illuminated edge, with the beak in ruby glass.
  const spine=[[.355,1.799,.291],[.491,1.967,.225],[.573,2.144,.143],
    [.528,2.277,.103],[.453,2.421,.089],[.407,2.571,.082],[.416,2.738,.073],
    [.496,2.889,.068],[.639,2.956,.072],[.766,2.912,.075]]
  const neck=(j,u)=>{
    const [x,y,w]=spine[j]
    const a=spine[Math.max(0,j-1)],b=spine[Math.min(spine.length-1,j+1)]
    const q=w*u/Math.hypot(b[0]-a[0],b[1]-a[1])
    return point(x+(b[1]-a[1])*q,y-(b[0]-a[0])*q,.111)
  }
  for(let j=0;j<spine.length-1;j++){
    enamel(d,[neck(j,-1),neck(j,1),neck(j+1,1),neck(j+1,-1)],[sky,plumage,plumage,rim])
    d.rod(neck(j,1),neck(j+1,1),.012,honey,'shade',5)
  }
  round(.726,2.926,.115,.141,.103,rim,plumage,15)
  round(.776,2.934,.121,.028,.026,ink,ink,9)
  round(.784,2.94,.129,.009,.009,white,white,6)
  enamel(d,[point(.837,2.938,.124),point(1.062,2.773,.124),point(.805,2.849,.124)],
    [0xea572c,honey,0x5a152b])
  for(let j=0;j<8;j++){
    const u=j/7,a=1.5*u
    const x=-.106-.987*sin(a),y=2.136+1.037*cos(a)
    leaf(.383-.239*u,1.769+.164*u,x,y,.092+.009*j,.157,
      j%2?rim:ink,sky,plumage)
  }
  for(let i=0;i<5;i++){
    const h=.091*i
    leaf(.446-.091*i,1.696,-.442-.114*i,1.846+h,.166+.009*i,.071,plumage,sky,rim)
  }
  for(const u of both){
    for(let i=0;i<4;i++){
      const x=u*(.793+.107*i)
      leaf(x,1.005,x+u*(.148-.057*i),1.483+.192*i,.114+i*.008,.042,bronze,sky,border)
    }
    d.block(u*1.205,.762,.091,.041,2.839,.079,bronze,'metal')
    d.panel(u*1.204,.769,.133,.011,2.826,honey,'shade')
    d.block(u*1.361,.071,.183,.028,3.507,.046,bronze,'metal')
  }
  d.block(0,.11,.078,2.381,.679,.053,lead,'marble')
  for(let j=-6;j<=6;j++){
    const h=.244+.314*cos(j*.76)**2
    d.block(j*.164,.17,.129,.111,h,.059,j%2?0x513035:0x362033,'metal')
    d.panel(j*.164,.178,.162,.019,h-.035,bronze,'shade')
  }
  d.block(0,.744,.119,2.506,.065,.172,bronze,'metal',.026)
  aureole(d,0,3.354,.246,2.383,2.813,light,.084)
}
