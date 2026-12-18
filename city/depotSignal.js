import { Draft, HALF, sin, cos, tint } from './draft.js'
import { hoop, wheel } from './movement.js'
import { enamel } from './enamel.js'

const gold=0xeeb671,copper=0x9b5539,iron=0x101b30
const colors=[0xff3624,0xffaf3b,0x48ffd0]

// The head on the right faces cars entering the tunnel. The one on the
// left repeats the indication for the approaching car on the return line.
// Measure past the hidden wrap as well so the signal does not skip on exit.
export function trackAspect(cars,dir,x){
  let aspect=2
  for(const t of cars) {
    if(dir!==t.dir)continue
    const d=dir*(t.position.x-x)
    const lead=d>192?d-384:d< -192?d+384:d
    if(lead>=-5.57&&lead<=17.18)return 0
    if(lead>17.18&&lead<37.41 || lead>=-20.22&&t.speed<.25&&lead<0)aspect=1
  }
  return aspect
}

export function signals(ctx,d,side){
  const [x,,z]=d.world(0,0,0)
  const lenses=new Draft(ctx.materials,d.name+' • signals')
  const elements=[]
  // New castings stay inside the island. The back of each bracket and its
  // feed tube are visible from the other platform.
  d.block(0,3.901,.023,1.62,.079,.349,gold,'metal',.03)
  d.block(0,2.189,.023,1.62,.098,.349,copper,'metal',.036)
  d.block(0,4.042,.278,.989,.522,.198,copper,'metal',.057)
  d.panel(0,4.089,.386,.86,.431,iron,'metal')
  enamel(d,'24',0,4.092,.4,1.33,.449,gold)
  for(const s of [-1,1]){
    const u=s*.438
    d.block(u,2.234,.129,.629,1.664,.338,iron,'metal',.111)
    d.block(u,2.284,.269,.565,1.553,.214,copper,'metal',.072)
    d.panel(u,2.343,.386,.478,1.459,0x130f1c,'metal')
    d.chain([[u,2.269,-.015],[u,1.934,-.017],[s*.217,1.688,-.013]],.042,copper,'metal',6)
    d.rod([u,4.004,.082],[s*.311,4.401,.088],.038,gold,'metal',4)
    for(let j=0;j<3;j++){
      const y=3.562-.497*j
      wheel(d,u,y,.421,.224,.101,iron,'metal',16)
      hoop(d,u,y,.432,.207,.029,gold,'metal',16)
      hoop(d,u,y,.441,.165,.014,0xa57556,'metal',16)
      for(let i=-4;i<4;i++) {
        const p=(i,z)=>[u+.215*sin(i*HALF/5),y+.217*cos(i*HALF/5),z]
        d.face([p(i,.415),p(i+1,.415),p(i+1,.569),p(i,.569)],tint(copper,1.5),'metal')
        d.face([p(i,.569),p(i+1,.569),p(i+1,.415),p(i,.415)],iron,'metal')
      }
    }
  }
  lenses.at(x,0,z,-side*HALF,()=>{
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const u=s*.438,y=3.562-.497*j
      const b=lenses.batch('lamp'),start=b.p.length
      const c=colors[j]
      lenses.ball(u,y,.444,.154,.154,.047,tint(c,1.88),'lamp',10)
      hoop(lenses,u,y,.493,.104,.025,tint(c,2.92),'lamp',18)
      wheel(lenses,u,y,.501,.049,.015,tint(c,3.25),'lamp',12)
      elements.push({s,j,start,end:b.p.length})
    }
  })
  const group=lenses.finish(ctx.scene),mesh=group.children[0]
  const attrs=mesh.geometry.attributes.color,values=attrs.array.slice()
  let prior=-1
  ctx.updates.push((dt,time,people)=>{
    const cars=people?.roadCast?.trams
    if(!cars)return
    const left=trackAspect(cars,-side,x),right=trackAspect(cars,side,x)
    const key=left*3+right
    if(key===prior)return
    prior=key
    for(const {s,j,start,end} of elements){
      const strength=(s===1?right:left)===j?1:.021
      for(let i=start;i<end;i++)attrs.array[i]=strength*values[i]
    }
    attrs.needsUpdate=true
  })
}
