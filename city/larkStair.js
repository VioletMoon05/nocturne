import { HALF, TAU, cos, sin, tint } from './draft.js'
import { geometry } from './lark.js'
import { iron, gunmetal, edge, brass, rim, pine, red } from './larkBrass.js'
import { imprint, transfer } from './larkFoundry.js'

const {high,low,turn,base,middle,half,first,second,steps,rise,tread,flight,landing}=geometry
const pair=[-1,1]
const rusty=0x74452e,polish=0xdaa163,glass=[2.133,1.15,.441]
const box=(d,x,y,z,w,h,t,c)=>d.block(x,y,z,w,h,t,c,'metal')
const pipe=(d,a,b,r,c)=>d.rod(a,b,r,c,'metal',5)

function lantern(ctx,d,x,y,z) {
  // The baluster swells into a small caged lamp below the sweep of
  // the handrail. No posts stand in the shoulder space on the landing.
  d.rod([x,y+.073,z],[x,y+.362,z],.057,gunmetal,'metal',7)
  d.column(x,y+.321,z,.063,.049,brass,'metal',.076,7)
  d.rod([x,y+.365,z],[x,y+.809,z],.066,glass,'lamp',8,.072)
  for(const h of [.407,.759])d.rod([x,y+h,z],[x,y+h+.022,z],.076,brass,'metal',8)
  d.column(x,y+.807,z,.081,.038,gunmetal,'metal',.08,8)
  d.rod([x,y+.843,z],[x,y+.932,z],.08,brass,'metal',8,.038)
  d.rod([x,y+.924,z],[x,y+1.073,z],.034,edge,'metal',6,.04)
  for(let j=0;j<4;j++) {
    const a=(j+.5)*HALF
    const u=x+.071*cos(a),v=z+.071*sin(a)
    pipe(d,[u,y+.358,v],[u,y+.831,v],.009,iron)
  }
  const [u,h,v]=d.world(x,y+.596,z)
  ctx.glow(u,h,v,0xffad50,1.733,.491,'railway')
}
export function rest(ctx,d,y,z,upper) {
  for(const s of pair){
    const x=s*(half-.025)
    lantern(ctx,d,s*(half+.017),y,z+landing*.5)
    const from=z+.098,to=z+landing-.098
    box(d,x,y-.226,z+landing*.5,.092,.332,landing-.016,gunmetal)
    for(const a of [from,to]){
      pipe(d,[x,y+.124,a],[x,y+.996,a],.033,brass)
      pipe(d,[x,y+.183,a],[x,y+.732,z+landing*.5],.023,edge)
    }
  }
  const [x,h,t]=d.world(0,y+.762,z+.329)
  ctx.lights.push({x,y:h,z:t,radius:4.721,color:upper?0xffb566:0xffb576,strength:1.34})
}
export function turnLamps(ctx,d){
  const z=turn
  // Two low opal footlights shielded by the return rail.
  for(const x of [first,second]){
    box(d,x,middle+.04,z+.041,.715,.153,.102,gunmetal)
    d.panel(x,middle+.071,z+.095,.67,.082,[.516,1.544,1.581],'lamp')
    for(const a of [-.271,-.207,.207,.271])box(d,x+a,middle+.057,z+.096,.016,.112,.017,brass)
    const [u,h,v]=d.world(x,middle+.119,z+.122)
    ctx.glow(u,h,v,0x88e6e8,1.687,.461,'railway')
  }
  const [u,h,v]=d.world(first+.756,middle+.793,z+.302)
  ctx.lights.push({x:u,y:h,z:v,radius:4.327,color:0x85e1e9,strength:1.336})
  for(let k=0;k<2;k++){
    const x=k===0?first:second
    const y=middle+.002
    imprint(d,'grate',[[x-.836,y,low],[x+.836,y,low],[x+.836,y,turn+.058],[x-.836,y,turn+.058]])
  }
}
export function stepsPressed(d,w,z,y,k,j) {
  const u=y+rise
  const warm=.149+.727*(1-Math.min(j,steps-1-j)/(steps*.5))
  const tone=[1.17+.87*warm,1.12+.444*warm,1.18+.154*warm]
  const lit=(k===0?1.428:1.277)+.109*(j%3)
  const flip=j%3===2?[[1,0],[0,0],[0,1],[1,1]]:undefined
  imprint(d,'riser',[[w,y,z],[-w,y,z],[-w,u,z],[w,u,z]],tone.map(c=>c*lit),flip)
  imprint(d,'tread',[[w,u,z],[-w,u,z],[-w,u,z+tread],[w,u,z+tread]],tone,flip)
}
export function stepPlate(d,w,y,z){
  const floor=y+.001
  for(let i=0;i<4;i++){
    const a=z+i*landing*.25,b=a+landing*.25
    imprint(d,'tread',[[w,floor,a],[-w,floor,a],[-w,floor,b],[w,floor,b]])
  }
}
export function landingIron(ctx,d,index){
  const color=index?red:pine
  for(const s of pair){
    const x=first+s*(half+.007)
    d.at(x,0,0,s*HALF,()=>{
      for(let j=0;j<4;j++){
        const x=-s*(-1.988+j*1.668)
        transfer(d,'plate',x,.237,.014,1.564,.283,[1.39,1.142,.973])
        box(d,x,2.679,.051,1.513,.093,.06,color)
        box(d,x,2.663,.07,1.29,.026,.048,brass)
        box(d,x,2.733,.055,1.547,.041,.083,edge)
        if(j%2===0){
          d.block(x,2.603,.082,1.018,.064,.033,glass,'lamp')
          for(const u of [-.483,.483])box(d,x+u,2.579,.072,.062,.143,.051,gunmetal)
          const [u,h,v]=d.world(x,2.586,.118)
          ctx.glow(u,h,v,0xffb56c,1.927,.317,'railway')
          ctx.lights.push({x:u,y:h,z:v,radius:2.883,color:0xffb965,strength:.78})
        }
      }
      for(const z of [-2.797,-1.124,.547,2.211,3.879]){
        const u=-s*z
        const h=z>2.2?2.478:z>.5?2.91:z>-1.8?3.889:4.449
        box(d,u,.129,.053,.074,h,.077,gunmetal)
        for(const y of [.198,.493,2.42])box(d,u,y,.057,.113,.091,.083,rusty)
        for(const sign of pair)box(d,u+.028*sign,.164,.089,.009,h-.04,.011,brass)
      }
    })
  }
}

// Each folded side plate is stamped with two staggered rows of studs.
// The fret in the triangular opening stays distinct from the climber.
export function stairDetails(d,upper) {
  const x=upper?second:first,y=upper?middle:base
  d.at(x,y,upper?low:high,upper?0:Math.PI,()=>{
    for(const sign of pair)for(let k=0;k<2;k++){
      const a=sign*(half-.021),z0=k*(flight+landing),y0=k*steps*rise
      const om=flight/6,h=steps*rise/6
      const plate=sign*(half+.014)
      for(let i=0;i<6;i++){
        const z=z0+i*om,y=y0+i*h
        const corners=[[plate,y-.277,z],[plate,y+.151,z],[plate,y+h+.151,z+om],[plate,y+h-.277,z+om]]
        if(sign<0)corners.reverse()
        imprint(d,'arch',corners,tint(0xffffff,.843+.056*((i+2*k)%3)))
        const u=z+.5*om,v=y+.5*h+.535
        const path=Array.from({length:9},(_,j)=>{
          const angle=TAU*j/8
          return [a,v+.128*cos(angle)+.072*sin(angle),u+.131*sin(angle)]
        })
        d.chain(path,.015,i%2?brass:polish,'metal',3)
        pipe(d,[a,v-.078,u],[a,v+.291,u],.013,rusty)
        d.rod([a,y+.938,z],[a,y+1.015,z],.046,brass,'metal',6,.045)
        d.rod([a,y+.238,z],[a,y+.337,z],.051,edge,'metal',5,.05)
        if(i%2===0)d.rod([a,y+1.058,z],[a,y+1.087,z+.041],.062,rim,'metal',8)
      }
    }
  })
}
