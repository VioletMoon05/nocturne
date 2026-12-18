import { TAU, HALF, cos, sin, tint } from './draft.js'
import { patch, spot } from './pigment.js'
import { lettering } from './southInk.js'
import { cartouche } from './southGarden.js'

// A stained-glass bouquet extends from the narrow corner pier between
// Fleurs and the gramophone shop. The petals curl inward in profile,
// each on its own curved lead rib, so it reads from both side streets.
const sides=[-1,1],bronze=0x9b6144,brass=0xe2a664,glint=0xffd68c,cream=0xffecc7
const shadow=0x161625,teal=0x123539,rose=0xfd6867,pink=0xff9e87,mint=0x8df8bd,sea=0x168e7c

function tulip(ctx,d,lean,y,z,m){
  const root=7.198
  const stem=t=>[lean*(1.887*t*t*(1.524-.524*t)),root+(y-root)*t,z-.652*(1-t)*(1-t)]
  const line=[]
  for(let j=0;j<=10;j++)line.push(stem(j/10))
  d.chain(line,.103,bronze,'metal',6)
  d.chain(line.map(([u,v,r])=>[u,v,r+.089]),.042,mint,'shade',5)
  const [x]=stem(1)
  const r=[.175,.824,.978,.849,.583]
  const base=[.019,.437,1.173,1.909,2.676]
  const bright=lean?0xff9860:rose
  const tints=[0xffc464,cream,lean?0xffce73:pink,bright,0xd4384c]
  const rim=(a,j,s)=>{
    const bend=s*TAU*.5/7*(1-.875*(j/4)**3)
    const radius=r[j]*(1+.199*(1-Math.abs(s)))
    const v=base[j]-.187*Math.abs(s)+.211*cos(a*3)*(j/4)**2
    return [x+m*(radius*cos(a+bend)+v*lean*.343),y+m*(v-.239*lean*cos(a+bend)),z+m*radius*sin(a+bend)]
  }
  for(let k=0;k<7;k++){
    const a=TAU*k/7,line=[]
    for(let j=0;j<=4;j++)line.push(rim(a,j,0))
    d.chain(line,m*.026,brass,'metal',4)
    for(const s of sides){
      const col=s>0?.831:1.224
      const petal=[]
      for(let j=0;j<4;j++){
        const p=(t,b)=>rim(a,t,b)
        patch(d,[p(j,0),p(j+1,0),p(j+1,s),p(j,s)],
          [tint(tints[j],col),tint(tints[j+1],col),tint(tints[j+1],.479),tint(tints[j],.723)],'shade')
        if(j===0)petal.push(p(j,s))
        petal.push(p(j+1,s))
      }
      petal.push(line[4])
      d.chain(petal,.031*m,teal,'metal',4)
    }
  }
  d.column(x,y-.169*m,z,.148*m,.402*m,brass,'metal',.42*m,7)
  ctx.glow(...d.world(x,y+.918*m,z+.821*m),lean?0xff7c56:rose,3.798*m,.326,'plate')
}

function blade(d,s,k) {
  const pos=(t,w=0)=>{
    const bow=sin(t*HALF*1.651)
    const breadth=sin(t*Math.PI)
    return [s*(t*(2.129+1.465*k)+.525*w*breadth),
      7.371+t*(3.257-1.918*k)+.693*bow-.239*w*breadth,
      1.642+bow*(1.365-.513*k)+.292*breadth*(1-Math.abs(w))]
  }
  for(const a of sides){
    const contour=[]
    for(let j=0;j<9;j++){
      const u=j/9,t=u+1/9
      const edge=a===1?.816:1.132
      const c=tint(sea,.541+t*edge)
      patch(d,[pos(u,.029*a),pos(t,.029*a),pos(t,a),pos(u,a)],
        [c,tint(mint,edge*t),c,teal],'shade')
      contour.push(pos(u,a))
    }
    contour.push(pos(1,a))
    d.chain(contour,.032,brass,'metal',5)
  }
}

function glassDrop(d,x,y,z,h,c) {
  const p=[x,y-h,z]
  for(let i=0;i<5;i++){
    const a=TAU*i/5,b=a+TAU/5
    const rim=a=>[x+.162*cos(a),y-.302*h,z+.162*sin(a)]
    patch(d,[[x,y,z],rim(a),rim(b)],[cream,tint(c,.621),c],'shade')
    patch(d,[rim(b),rim(a),p],[c,tint(c,i%2?.541:1.392),cream],'shade')
  }
}

export function tulips(ctx,d){
  // Flush pedestal at hand height. The sculpted lamp only projects over
  // the footpath above the lintel, leaving the narrow corner free.
  d.block(0,.136,.083,1.049,7.372,.546,teal,'metal',.149)
  d.at(0,2.189,.362,0,()=>cartouche(d))
  for(const y of [.108,.372,.481,2.719,4.073,4.316,5.186,6.414,6.619]){
    d.block(0,y,.136,y<4?1.181:1.427,.084,.543,bronze,'metal',.085)
  }
  for(const s of sides){
    const x=s*.365
    d.column(x,.573,.362,.036,3.411,brass,'metal',.027,6)
    d.column(x,2.857,.424,.029,1.076,glint,'lamp',.036,6)
    for(const h of [.862,1.117,1.361]){
      d.rod([x,h,.385],[0,h+.276,.385],.027,brass,'metal',4)
    }
    d.rod([x,4.512,.343],[x*.71,6.449,1.756],.092,brass,'metal',5)
    d.rod([0,10.213,.136],[s*1.801,10.749,1.586],.069,bronze,'metal',5)
  }
  for(const s of sides)for(const k of [0,1])blade(d,s,k)
  tulip(ctx,d,0,11.702,1.867,1.218)
  for(const s of sides)tulip(ctx,d,s,10.537,1.793,.901)

  // A fluted chalice in alternating jade and amber glass. The chains of
  // pendants under its lip catch light as the visitor looks up.
  const p=(i,r,y)=>[r*cos(TAU*i/16),y,1.639+r*sin(TAU*i/16)]
  const levels=[[.168,5.051],[.422,5.947],[1.193,6.771],[1.481,7.292],[1.281,7.583]]
  for(let i=0;i<16;i++){
    const c=i%2?0x479a96:0x406777
    for(let j=0;j<4;j++){
      const P=p(i,...levels[j]),Q=p(i+1,...levels[j]),R=p(i+1,...levels[j+1]),S=p(i,...levels[j+1])
      patch(d,[P,Q,R,S],j===1?[c,teal,mint,sea]:[teal,c,c,teal],'shade')
      d.rod(P,S,.039,brass,'metal',5)
      if(j===2)d.rod(R,S,.057,glint,'shade',5)
    }
    d.rod(p(i,1.281,7.603),p(i+1,1.281,7.603),.066,brass,'metal',6)
    const [x,y,z]=p(i,1.481,7.227)
    const h=i%2?.419:.651
    d.column(x,y-h,z,.019,h,brass,'metal',.022,5)
    glassDrop(d,x,y-h,z,i%2?.611:.849,i%2?mint:glint)
  }
  d.column(0,4.863,1.639,.174,.287,brass,'metal',.274,8)
  glassDrop(d,0,4.902,1.639,.791,pink)
  spot(d,0,.015,1.793,1.276,1.213,0x523031)
}

// Enamel fascias hold the original names. Vary the housings, portieres
// and edge detail so these are legible across the full width of the road.
export const board=id=>(ctx,d)=>{
  const record=id===12,star=id===13
  const color=record?rose:star?0x89ceff:mint
  const paint=record?0x492132:star?0x182047:teal
  const y=record||star?4.731:3.898
  const w=record||star?6.703:6.237,z=.733
  d.block(0,y-.097,.298,w+.382,1.216,.786,paint,'metal',.093)
  lettering(d,id,0,y,z,w,1.022)
  for(const h of [y-.128,y+1.067]){
    d.block(0,h,.703,w+.401,.077,.146,brass,'metal',.062)
    d.panel(0,h+.029,.781,w+.311,.027,glint,'shade')
  }
  for(const s of sides){
    const end=s*(w*.5+.297)
    for(let j=0;j<3;j++){
      const l=7.881-1.226*j
      const h=y+.465+.207*(j-1)
      const path=[[end,h,.587],[end+s*.817,h,.58],
        [end+s*1.072,h+.237,.562],[end+s*l,h+.237,.561]]
      d.chain(path,.068,bronze,'metal',5)
      d.chain(path.map(([x,y,z])=>[x,y,z+.063]),.024,j===1?color:brass,'shade',4)
    }
    if(record){
      const x=end+s*2.817,b=y+.706
      for(const [r,c,k] of [[.722,brass,0],[.677,shadow,.021],[.229,rose,.041]]){
        const pts=[]
        for(let j=0;j<24;j++)pts.push([x+r*cos(TAU*j/24),b+r*sin(TAU*j/24),.709+k])
        d.face(pts,c,'shade')
        if(r>.23)d.chain([...pts,pts[0]],.025,r>.7?glint:bronze,'shade',4)
      }
      d.ball(x,b,.774,.046,.046,.039,cream,'lamp',6)
    }
  }
  ctx.glow(...d.world(0,y+.471,z+.181),color,5.421,.156,'plate')
}
