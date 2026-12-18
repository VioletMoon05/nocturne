import { TAU,cos,sin } from './draft.js'
import { chart } from './lockWorksType.js'
import { ink,steel,pine,brass,bronze,amber,bone,sides } from './lockWorksSkin.js'
import { bridgeZ } from './river.js'

function chandelier(d,z){
  // Turned guard with three sections of fluted opal glass, a ventilated
  // cap and blackened bronze ribs. Its old point light stays in place.
  const shape=[[3.759,.057],[3.804,.203],[3.843,.238],[3.918,.309],[4.059,.354],[4.102,.327]]
  for(let i=0;i<shape.length-1;i++){
    const [y,r]=shape[i],[h,s]=shape[i+1]
    d.column(0,y,z,r,h-y,i===1?bronze:i===2?bone:amber,i===1?'brass':'opal',s,24,0,false)
  }
  for(const [y,r,h,c] of [[3.736,.068,.073,brass],[3.828,.266,.038,bronze],[4.065,.386,.066,ink],[4.112,.422,.072,bronze],[4.167,.491,.073,steel],[4.228,.512,.064,pine]]){
    d.column(0,y,z,r,h,c,c===ink?'iron':'brass',r*.966,19)
  }
  for(let j=0;j<16;j++){
    const a=j*TAU/16
    const p=([y,r])=>[(r+.006)*cos(a),y,z+(r+.006)*sin(a)]
    d.rod(p(shape[2]),p(shape[3]),.011,bronze,'brass',4)
    d.rod(p(shape[3]),p(shape[4]),.012,ink,'iron',4)
    d.column(.459*cos(a),4.188,z+.459*sin(a),.036,.047,brass,'brass',.028,6)
  }
}

function span(d,z,gilded){
  const n=20
  const point=(i,b,h)=>[-(3.061+h)*cos(i*Math.PI/n),3.119+(1.087+h)*sin(i*Math.PI/n),z+b]
  for(let j=0;j<n;j++){
    const r=j+.028,l=j+.977
    const top=gilded?.277:.145,gap=gilded?.172:.071
    const color=j%2?0x706457:0x665a52
    for(const s of sides){
      d.face([point(r,s*gap,0),point(l,s*gap,0),point(l,s*gap,top),point(r,s*gap,top)],gilded?color:steel,gilded?'stone':'iron')
    }
    d.face([point(r,-gap,0),point(r,gap,0),point(l,gap,0),point(l,-gap,0)],gilded?0x956345:0x293548,gilded?'stone':'iron')
    if(!gilded)continue
    d.rod(point(j,.18,.016),point(j+1,.18,.016),.044,brass,'brass',6)
    d.rod(point(r,.184,.246),point(l,.184,.246),.019,bronze,'copper',4)
    if(j%2===1)d.pin(...point(j+.5,.169,.124),.038,brass,'brass')
  }
  if(gilded){
    d.mould(0,4.458,z+.201,.491,.601,.178,pine,'verdigris',.082)
    d.pin(0,4.438,z+.192,.173,brass,'brass',.099,10)
    d.pin(0,4.438,z+.284,.114,amber,'opal',.052,10)
    for(const s of sides){
      d.mould(s*3.002,3.063,z+.083,.633,.299,.222,steel,'iron',.057)
      d.bar(s*3.024,3.146,z+.071,.732,.079,.19,brass,'brass',.042)
      for(let i=-1;i<=1;i++)d.pin(s*2.992+.173*i,3.047,z+.082,.042,bronze,'copper',.063)
    }
  }
}

function rail(d,s){
  // The two feed pipes meet the steam manifold below the stone arch. The
  // service collars mask the joins under each transverse rib.
  const u=s*2.503
  for(const [x,y,r,c] of [[u,3.137,.115,bronze],[s*2.229,3.317,.071,pine],[s*2.04,3.394,.046,brass]]){
    d.rod([x,y,-6.781],[x,y,6.781],r,c,c===pine?'verdigris':'copper',10)
    for(let j=-3;j<=3;j++){
      const z=j*2.178
      d.rod([x,y,z-.069],[x,y,z+.069],r+.037,brass,'brass',9,r+.041,true)
    }
    for(const f of sides){
      const v=[x,y,6.841*f]
      d.ball(...v,r*1.247,r*1.251,r*1.237,bronze,'copper',7)
      d.rod(v,[2.982*s,y-.318,6.878*f],r*.937,c,'copper',8)
    }
  }
  for(let i=-2;i<=2;i++){
    const z=i*2.178
    d.rod([2.725*s,3.207,z],[1.873*s,3.421,z],.049,steel,'iron',6)
    d.rod([1.873*s,3.421,z],[1.873*s,4.174,z],.033,bronze,'brass',6)
    for(const k of [0,1]){
      const x=(2.217+.236*k)*s
      d.rod([x,3.18-k*.16,z+.197],[x,3.18-k*.16,z+1.877],.013,k?bronze:amber,k?'brass':'opal',5)
    }
  }
}

export function hydraulicArcade(d){
  d.at(208.835,0,bridgeZ,0,()=>{
    for(let j=-2;j<=2;j++)span(d,j*2.178,false)
    for(const s of sides){
      chandelier(d,s*4.683)
      rail(d,s)
      d.at(0,0,0,s>0?0:Math.PI,()=>{
        span(d,6.792,true)
        if(s>0){
          d.mould(0,5.157,7.059,6.488,.918,.439,ink,'iron',.094)
          d.mould(0,5.197,7.122,5.768,.763,.099,bronze,'brass',.113)
          chart(d,'power',0,4.866,7.143,5.613,.661,bone)
        }
      })
    }
  })
}
