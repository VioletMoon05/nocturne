import * as THREE from 'three'
import { cos, sin, TAU, tint } from './draft.js'
import { bronze, copper, brass, iron, navy, amber, pearl, sides } from './southWharfAlloy.js'
import { neonBlade } from './southWharfNeon.js'

const honey=0xffb73c,lip=0xffde8a,cherry=0xff4429,ink=0x170e24

// A tenor curves from the reed down the straight stretch of the body,
// around the bow, then rolls out into an open bell. Derive the keywork
// and hoop positions from that same curve, including its varying bore.
function tenor(d){
  const pts=[
    [2.371,3.069,.571,.132],[1.983,3.127,.536,.167],
    [1.457,3.247,.522,.169],[.64,3.688,.464,.193],
    [-.167,3.819,.412,.206],[-.744,3.456,.397,.213],
    [-.801,2.787,.368,.238],[-.519,1.854,.376,.266],
    [-.169,.673,.39,.304],[.184,-.508,.404,.345],
    [.532,-1.673,.411,.392],[.626,-2.344,.406,.417],
    [.255,-2.993,.394,.433],[-.451,-3.168,.413,.445],
    [-1.129,-2.836,.448,.463],[-1.432,-2.183,.527,.489],
    [-1.578,-1.465,.669,.527],[-1.739,-.877,.809,.573],
    [-1.931,-.474,.992,.721],[-2.249,-.137,1.271,1.163],
    [-2.296,-.106,1.305,1.329]
  ]
  const path=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)))
  const length=pts.length-1
  const ring=t=>{
    const j=Math.min(Math.floor(t),length-1)
    const r=THREE.MathUtils.lerp(pts[j][3],pts[j+1][3],t-j)
    const P=path.getPoint(t/length),T=path.getTangent(t/length)
    const U=new THREE.Vector3(T.y,-T.x,0).normalize(),V=T.clone().cross(U)
    const f=(a,add=0)=>P.clone().addScaledVector(U,(r+add)*cos(a)).addScaledVector(V,(r+add)*sin(a))
    return {T,P,f,r}
  }
  const n=24,h=3*length
  const batch=d.batch('foil'),ox=batch.p.length/3
  let arc=0
  for(let i=0;i<=h;i++){
    const t=i/3,{P,T,f}=ring(t)
    const prior=ring(Math.max(t-.164,0)),next=ring(Math.min(t+.164,length))
    const slope=(next.r-prior.r)/next.P.distanceTo(prior.P)
    if(i)arc+=P.distanceTo(ring(t-1/3).P)
    for(let k=0;k<=n;k++){
      const a=k*TAU/n,q=f(a)
      const N=q.clone().sub(P).normalize().addScaledVector(T,-slope).normalize()
      const steel=t<1.214?ink:t<1.711?bronze:honey
      d.vertex(batch,...q.toArray(),N.x,N.y,N.z,tint(steel,1.093+.119*sin(a*5)),arc*.415,a)
      if(!k||!i)continue
      const m=ox+i*(n+1)+k
      batch.i.push(m-n-2,m-n-1,m,m-n-2,m,m-1)
    }
  }
  const circle=(t,w,c,surface)=>{
    const {f}=ring(t)
    const p=k=>f(k*TAU/n,.013).toArray()
    for(let k=0;k<n;k++)d.rod(p(k),p(k+1),w,c,surface,6)
  }
  for(const t of [1.046,1.572,5.63,6.13,10.48,11.381,14.372,17.949,19.839])circle(t,.044,t===19.839?lip:amber,'bronze')
  circle(20,.043,tint(lip,1.593),'wake')
  circle(18.171,.018,honey,'bulb')
  for(const t of [2.123,5.747,8.031,10.438,13.519,16.284]){
    const p=ring(t).P.toArray()
    d.rod([p[0],p[1],-1.369],p,.087,bronze,'plate',8)
    d.rod([p[0],p[1]+.743,-1.213],p,.041,brass,'bronze',6)
  }
  const seat=(t,x,y)=>{const q=ring(t).P;return [q.x+x,q.y+y,q.z+ring(t).r+.092]}
  for(const [t,u] of [[5.921,7.973],[8.049,10.612]]){
    d.rod(seat(t,.317,.03),seat(u,.359,.036),.046,lip,'screw',8)
    for(let k=0;k<4;k++){
      const v=THREE.MathUtils.lerp(t+.244,u-.269,k/3)
      const [x,y,z]=seat(v,0,0)
      d.boss(x,y,z-.286,.203,bronze,'bronze',12,.244)
      d.boss(x,y,z-.038,.194,ink,'plate',12,.061)
      d.boss(x,y,z+.023,.172,honey,'screw',12,.061)
      d.boss(x,y,z+.091,.108,k<3?pearl:brass,k<3?'glass':'screw',12,.048)
      d.rod([x+.183,y-.06,z+.033],[x+.366,y+.034,z],.051,brass,'bronze',6)
      d.ball(x+.332,y+.036,z,.081,.074,.074,lip,'bronze',7)
    }
  }
  for(const t of [14.699,15.459,16.142]){
    const [x,y,z]=seat(t,0,0)
    d.boss(x,y,z-.279,.266,bronze,'bronze',14,.277)
    d.boss(x,y,z+.013,.231,honey,'screw',16,.042)
    d.bezel(x,y,z+.068,.232,.027,lip,'bronze',16)
    d.rod([x-.252,y,z+.091],[x+.267,y,z+.093],.043,brass,'bronze',6)
  }
  const {P,T,r}=ring(0)
  d.rod(P.toArray(),P.clone().addScaledVector(T,-.389).toArray(),r,ink,'plate',10,.063,true)
  // A single reflected strip picks up the crimson blade next door.
  for(let j=6;j<48;j++){
    const f=k=>ring(k/3).f(-2.631,.017).toArray()
    d.rod(f(j),f(j+1),.019,cherry,'wake',4)
  }
}

function note(d,x,y,z,h,tilt){
  const p=(u,v)=>[x+h*(u+v*tilt),y+h*v,z]
  d.ball(x,y,z,.237*h,.159*h,.088*h,lip,'sail',11)
  d.rod(p(.204,0),p(.204,1),.036*h,lip,'bulb',6)
  d.face([p(.204,1),p(.632,.812),p(.728,.593),p(.519,.729),p(.204,.833)],honey,'sail')
  d.chain([p(.204,1),p(.631,.811),p(.729,.589),p(.709,.429)],.021*h,honey,'bulb',5)
}

export function longPlay(ctx,d){
  d.at(157.612,0,82.211,2.424,()=>{
    neonBlade(d,'JAZZ',6.763,1.972,0xff321b,tint(0xff945e,2.04),.352)
    for(const s of sides){
      const x=s*1.038
      d.rod([x,14.352,-.181],[x*.603,16.607,-.451],.069,copper,'bronze',7)
      d.bar(x*.583,15.836,-.481,.154,2.017,.152,brass,'bronze')
    }
    d.boss(0,16.393,-.329,1.426,bronze,'bronze',28,.177)
    d.boss(0,16.393,-.141,1.276,ink,'plate',28,.096)
    d.bezel(0,16.393,-.016,1.223,.048,cherry,'bulb',28)
    note(d,-.397,15.707,.177,1.443,.237)
  })
  d.at(158.873,10.684,87.208,2.139,()=>{
    for(let j=-5;j<=5;j++){
      const x=j*.519
      const h=5.098-.329*Math.abs(j)
      // Stepped theatre slats, with a violet well between each copper return.
      d.bar(x,.417,-.728,.503,h*2,.583,navy,'plate')
      d.bar(x,.404,-.357,.094,h*2+.183,.127,copper,'bronze')
      for(const s of sides){
        d.bar(x,.417+s*(h-.629),-.269,.063,1.361,.077,s<0?amber:cherry,'wake')
        d.boss(x,.417+s*(h-1.481),-.254,.072,lip,'bulb',7,.075)
      }
    }
    for(const y of [-2.744,2.911]){
      d.bar(0,y,-1.144,5.784,.196,.271,iron,'plate')
      for(const s of sides)d.rod([s*1.663,y,-1.168],[s*1.663,y+.783,-3.444],.139,bronze,'bronze',7)
    }
    tenor(d)
    note(d,1.419,-.981,.193,.817,.264)
    note(d,1.051,.804,.379,1.486,.116)
    note(d,-1.897,1.662,.356,.951,-.273)
  })
  ctx.nav.air(158.291,6.03,85.057,5.741,11.919,10.37)
  ctx.glow(158.04,10.191,81.697,cherry,4.476,.313)
  ctx.glow(159.637,10.413,87.345,amber,3.719,.217)
}
