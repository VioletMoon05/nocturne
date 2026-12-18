import { TAU, cos, sin, tint } from './draft.js'
import { enamel, glassDrop, aureole } from './opalGlass.js'
import { brass, bronze, gold, blue, jade, night, pearl, soot, wine, curve, sides, overhead, anthemion, lantern } from './quayCraft.js'

const copper=0xa86842,indigo=0x1c2b47,ebony=0x101226
const mint=0x83d2ca,orange=0xec8350,red=0xc33843,white=0xffddae

function railing(d,p,span,c,style) {
  const q=(u,y,z=0)=>p(u,y,z)
  for(let j=0;j<span;j++){
    const a=j/span,b=(j+1)/span,m=(a+b)*.5
    const point=(n,h,k=.014)=>q(a+(b-a)*n,h,k)
    d.rod(q(a,0),q(a,.928),.031,bronze,'metal',5)
    d.rod(q(a,.857),q(b,.857),.026,brass,'metal',5)
    d.rod(q(a,.957),q(b,.957),.037,bronze,'metal',5)
    d.rod(q(a,.132),q(b,.132),.019,brass,'metal',4)
    if(style===0){
      d.chain([point(.5,.113),point(.037,.417),point(.5,.817),point(.964,.417),point(.5,.113)],.017,gold,'metal',4)
      const base=point(.5,.351,.03),tip=point(.5,.616,.03)
      enamel(d,[point(.271,.482),base,tip],[bronze,night,c])
      enamel(d,[point(.731,.482),base,tip],[brass,c,jade])
    }else{
      const eq=(s,v,k)=>point(.5+s*v,k,.041)
      for(const s of sides){
        const a=point(.5,.147)
        d.chain([a,eq(s,.365,.537),eq(s,.287,.732),point(.5,.849)],.018,brass,'metal',4)
        enamel(d,[a,eq(s,.247,.556),point(.5,.466,.073)],[bronze,c,night])
      }
    }
    if(j%3===1)d.column(...q(m,.92),.041,.098,brass,'metal',.023,6)
  }
  d.rod(q(1,0),q(1,.948),.032,bronze,'metal',6)
}

function support(d,x,y,z,w,c) {
  const p=(u,h,k=0)=>[x+k,y+h,z*u]
  d.block(x,y-1.079,.432,w,1.056,.764,indigo,'marble',.052)
  d.block(x,y-.06,z*.5,w+.039,.143,z+.077,bronze,'metal',.031)
  for(const v of sides){
    const k=w*.409*v
    const path=curve(9,t=>p(.346+.574*t,-1.001+1.698*t-.811*t*t,k))
    d.chain(path,.044,bronze,'metal',5)
    d.rod(p(.287,-.047,k),p(.889,-.058,k),.034,brass,'metal',5)
    for(let j=1;j<5;j++){
      const t=j/6.034
      d.rod(p(.346+.574*t,-1.001+1.698*t-.811*t*t,k),p(.346+.574*t,-.096,k),.019,k>0?c:gold,'metal',4)
    }
  }
  anthemion(d,x,y-1.196,.839,w*.63,c)
}

// Small private viewing boxes at both ends of the gallery. They return
// to the existing masonry and frame the upper windows without sealing them.
function returnBay(ctx,d,s,flowers) {
  const c=flowers?mint:orange
  const tile=flowers?jade:wine
  const x=7.037*s,y=7.394
  d.at(x,y,0,0,()=>{
    const p=(u,h,k=0)=>{
      const t=2*u-1
      return [3.067*t,h,1.571-.428*t*t+k]
    }
    for(const t of sides) {
      const u=2.091*t
      support(d,u,-.079,1.439,.368,c)
      const depth=p(t>0?1:0,.924)[2]
      for(const h of [.114,.84,.937])d.rod([3.067*t,h,.162],[3.067*t,h,depth],.026,bronze,'metal',4)
      d.block(3.067*t,.003,.681,.176,.184,.937,soot,'metal')
      d.column(3.067*t,.091,.704,.029,.839,brass,'metal',.029,6)
    }
    for(let j=0;j<12;j++) {
      const a=j/12,b=(j+1)/12
      const left=(h,k=0)=>p(a,h,k),right=(h,k=0)=>p(b,h,k)
      const back=(u,h)=>[p(u,h)[0],h,-.074]
      d.face([left(-.258),right(-.258),right(.14),left(.14)],tile,'marble')
      d.face([left(-.258),back(a,-.258),back(b,-.258),right(-.258)],soot,'metal')
      d.face([left(.14),right(.14),back(b,.14),back(a,.14)],blue,'metal')
      for(const [h,r,tone] of [[-.248,.034,brass],[-.168,.031,bronze],[.123,.047,copper]])d.rod(left(h,.026),right(h,.026),r,tone,'metal',5)
      const m=p((a+b)*.5,-.117,.058)
      enamel(d,[left(.074,.033),right(.074,.033),m],[bronze,j%2?tile:blue,c])
    }
    railing(d,(u,h,k)=>p(u,h+.118,k),12,c,flowers?1:0)
    for(const t of sides){
      const u=t>0?1:0,z=p(u,0)[2]
      d.block(3.067*t,-.171,z,.227,1.456,.216,indigo,'marble',.033)
      d.block(3.067*t,.934,z,.308,.098,.309,brass,'metal',.032)
      d.block(3.067*t,1.055,z,.292,.097,.291,tile,'marble',.031)
      d.column(3.067*t,1.117,z,.141,.092,bronze,'metal',.127,8)
      lantern(null,d,3.067*t,1.459,z,.149,c)
      aureole(d,3.067*t,1.517,z+.186,1.933,2.443,c,.144)
    }
    if(flowers){
      for(const sign of sides){
        const u=1.407*sign
        d.column(u,.129,.814,.259,.492,tile,'marble',.417,9)
        d.column(u,.613,.814,.439,.059,bronze,'metal',.443,9)
        for(let j=0;j<17;j++){
          const a=2.381*j
          const at=(t,w)=>[u+.581*t*cos(a)+w*sin(a),.647+(1.238-.047*j)*t+.278*sin(t*Math.PI),.817+.462*t*sin(a)-w*cos(a)]
          const m=at(.636,0),v=at(1,0),o=at(0,0)
          const cream=j%5===1
          enamel(d,[o,at(.628,-.144),m],[night,jade,cream?mint:0x558575])
          enamel(d,[m,v,at(.624,-.144)],[0x376459,cream?mint:0x498378,0x214454])
          enamel(d,[o,at(.611,.145),v],[0x325549,j%2?jade:0x304d50,night])
        }
      }
    }else{
      // Velvet is stretched between the three posts like a theatre box.
      for(let j=0;j<30;j++){
        const p0=j/30,p1=(j+1)/30
        const hem=u=>.927-.293*Math.abs(sin(u*Math.PI*3))
        const top=u=>1.041-.126*Math.abs(sin(u*Math.PI*3))
        const t=(u,h)=>p(u,h,.082+.055*sin(u*TAU*3))
        const a=t(p0,hem(p0)),b=t(p1,hem(p1))
        enamel(d,[a,b,t(p1,top(p1)),t(p0,top(p0))],[0x5f1326,wine,red,0x8d1a2e])
        d.rod(a,b,.016,gold,'metal',4)
      }
      for(const t of [0,1/3,2/3,1])glassDrop(d,...p(t,.785,.117),.113,.343,pearled,copper)
    }
    overhead(ctx,d,0,-.298,.783,6.341,1.975,1.757)
  })
}
const pearled=0xffbaa2

// Marlowe's black lacquer box, framed in velvet with its own shelves of
// dinner jackets. The valance curls back into the window from either side.
function tailoring(ctx,d){
  const p=(u,h,k=0)=>[8.404*(u-.5),7.618+h,2.186-.624*(2*u-1)**2+k]
  for(const s of sides){
    support(d,s*3.276,7.571,1.892,.51,pearl)
    const z=p(s>0?1:0,0)[2]
    d.block(s*4.103,7.682,.71,.244,4.173,1.837,ebony,'marble',.064)
    for(const u of [1.889,4.092]){
      const v=p(.5+u/8.404,0)[2]
      d.column(s*u,7.761,v,.124,4.078,indigo,'marble',.115,8)
      d.column(s*u,11.673,v,.233,.156,bronze,'metal',.149,8)
      d.column(s*u,11.439,v,.105,.29,brass,'metal',.221,10)
      for(const a of [-.067,.067])d.rod([s*u+a,7.876,v+.096],[s*u+a,11.633,v+.101],.018,brass,'metal',4)
    }
    const start=4.074
    d.block(s*start,7.708,z,.231,.259,.39,bronze,'metal',.036)
    for(let j=0;j<9;j++){
      const pleat=(k,t)=>{
        const u=k/9
        const w=1.611-.983*sin(t*Math.PI)
        return [s*(3.902-u*w),7.941+t*3.552,1.173+.135*cos(k*2.573)+.227*sin(Math.PI*t)]
      }
      for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5
        let q=[pleat(j,a),pleat(j+1,a),pleat(j+1,b),pleat(j,b)]
        if(s>0)q=q.reverse()
        d.face(q,tint(wine,.81+.396*cos(2.573*j)),'velvet')
      }
      d.rod(pleat(j,.473),pleat(j+1,.473),.031,gold,'metal',4)
    }
  }
  d.block(0,7.847,.038,8.169,3.759,.277,soot,'marble')
  for(let j=-4;j<=4;j++){
    const x=.826*j
    d.panel(x,7.968,.241,.781,3.197,0x571b2c,'shade')
    for(const s of sides)d.panel(x+s*.274,8.007,.267,.033,3.166,0xb75e43,'shade')
  }
  // Show the tailoring high above the racks. Five distinct lapel shapes,
  // collar heights and bow ties are legible from the opposite pavement.
  for(let i=-2;i<=2;i++){
    const x=i*1.265
    const front=1.04+.057*cos(i*2)
    const color=i===1?0x733136:i===-1?0x53304d:0x202535
    const pt=(u,h,k=0)=>[x+u,8.28+h,front+k]
    const h=2.174+.088*sin(i*2)
    for(const s of sides){
      const x0=p=>pt(p*s,h-.085)
      const a=pt(.063*s,h-.144),b=pt(.527*s,h-.326),c=pt(.329*s,.196)
      enamel(d,[a,b,c,pt(.043*s,.129)],[color,0x44333c,night,ebony])
      enamel(d,[x0(.163),pt(.411*s,h-.274,.042),pt(.012*s,h-1.118,.053)],[copper,night,0x6b554d])
      enamel(d,[x0(.11),pt(.183*s,h-.319,.067),pt(.012*s,h-.826,.071)],[gold,0xe4c9a5,0x663734])
      d.rod([x,h+8.313,front],pt(.43*s,h-.269),.031,brass,'metal',5)
    }
    d.rod([x,11.448,front],[x,h+8.317,front],.021,bronze,'metal',5)
    d.panel(x,8.01+h,front+.073,.197,.067,night,'metal')
  }
  d.block(0,11.398,1.052,7.756,.072,.119,bronze,'metal')
  for(let j=0;j<18;j++){
    const a=j/18,b=(j+1)/18
    const t=(u,h)=>p(u,h,.03)
    d.face([p(a,.284),p(b,.284),p(b,3.893),p(a,3.893)],0x345b83,'glass')
    for(const [h,c] of [[-.186,blue],[3.893,indigo]]){
      const u=t(a,h),v=t(b,h)
      const back=z=>[t(z,h)[0],u[1],-.091]
      d.face([u,v,t(b,h+.484),t(a,h+.484)],c,'marble')
      d.face([u,back(a),back(b),v],ebony,'metal')
      d.rod(t(a,h+.036),t(b,h+.036),.068,bronze,'metal',5)
      d.rod(t(a,h+.391),t(b,h+.391),.033,brass,'metal',5)
      glassDrop(d,...p((a+b)*.5,h+.223,.076),.113,.247,j%3===2?pearl:mint,ebony)
    }
    const u=t(a,3.837),v=t(b,3.837),m=t((a+b)*.5,3.639)
    enamel(d,[u,v,m],[jade,bronze,pearl])
  }
  railing(d,(u,h,k)=>p(u,h+.226,k+.075),18,white,0)
  for(const x of [-1.259,0,1.259]){
    d.column(x,11.273,1.154,.026,.271,bronze,'metal',.033,7)
    d.column(x,11.141,1.154,.195,.142,brass,'metal',.059,8)
    d.column(x,11.064,1.154,.082,.089,pearl,'shade',.167,8)
    aureole(d,x,10.611,1.291,1.512,2.946,0xffbd74,.099)
  }
  overhead(ctx,d,0,6.447,1.051,8.49,5.668,2.441)
}

export function balconies(ctx,d,house) {
  if(house==='marlowe')tailoring(ctx,d)
  if(house==='etoile'||house==='fleurs')for(const s of sides)returnBay(ctx,d,s,house==='fleurs')
}
