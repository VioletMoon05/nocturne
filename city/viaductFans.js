import { Draft, TAU, sin, cos } from './draft.js'
import { transfer } from './viaductSigns.js'

const black=0x0f111d,iron=0x253247,copper=0x874d37,edge=0xb8834d
const bronze=0x9c633c,rim=0xe7ad69,green=0x224c4d

// Both impellers fit between their luminous rear vanes and the stationary
// guard. Each blade twists into the inlet and has a folded leading edge.
function impeller(ctx,d,y,cool) {
  const blade=new Draft(d.materials,'Lexington • '+(cool?'north':'west')+' exhaust')
  for(let i=0;i<5;i++){
    const p=(a,r,z)=>[r*cos(TAU*i/5+a),r*sin(TAU*i/5+a),z]
    const steps=[
      [0,.079,.647,.083],[.072,.261,.728,.245],
      [.347,.477,.928,.432],[.486,.529,.851,.54]
    ]
    for(let j=1;j<steps.length;j++){
      const [a,r,b,v]=steps[j-1],[m,t,n,u]=steps[j]
      blade.face([p(a,r,.013),p(m,t,.013),p(n,u,-.017),p(b,v,-.017)],j===3?iron:black,'metal')
      blade.face([p(a,r,.016),p(m,t,.016),p(m+.036,t,.015),p(a+.036,r,.015)],bronze,'metal')
    }
    blade.rod(p(.173,.091,.02),p(.292,.205,.013),.018,iron,'metal',5)
  }
  const seat=blade.finish(ctx.scene),rotor=seat.children[0]
  const [x,v,z]=d.world(0,y,.079)
  seat.position.set(x,v,z)
  seat.rotation.y=Math.atan2(d.s,d.c)
  const speed=cool?1.237:-2.182
  ctx.reflectionLimits.push({mesh:rotor,x,z,range:19})
  ctx.updates.push((dt,t=0)=>{
    seat.visible=seat.position.distanceToSquared(ctx.camera.position)<38**2
    if(seat.visible)rotor.rotation.z=speed*t
  })
}

export function ventilator(ctx,d,cool){
  const y=2.341
  const p=(a,r,z)=>[r*cos(a),y+r*sin(a),z]
  const disk=(r,h,v,col,k='metal')=>d.rod([0,y,h],[0,y,v],r,col,k,24,r,true)
  const band=(r,u,z,w,col,N=24)=>{
    for(let i=0;i<N;i++){
      const a=TAU*i/N,b=TAU*(i+1)/N
      d.face([p(a,r,z),p(b,r,z),p(b,u,w),p(a,u,w)],col,'metal')
    }
  }
  disk(.696,-.043,.029,black)
  disk(.559,.032,.043,cool?0x72caca:0xe3904a,'lamp')
  for(let i=-6;i<=6;i++){
    const x=i*.081,v=Math.sqrt(.558**2-x*x)
    d.panel(x,y-v,.049,.017,2*v,cool?green:bronze,'metal')
  }
  impeller(ctx,d,y,cool)
  band(.687,.638,.024,.102,cool?green:copper)
  band(.638,.615,.102,.121,edge)
  band(.615,.558,.121,.124,black)
  band(.558,.546,.124,.045,bronze)
  band(.384,.367,.138,.142,copper)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    if(i%2===0){
      d.rod(p(a,.096,.128),p(a,.576,.128),.021,iron,'metal',5)
      d.rod(p(a,.137,.148),p(a,.541,.148),.008,edge,'metal',4)
    }
    d.rod(p(a,.589,.118),p(a,.589,.143),.024,i%2?copper:rim,'metal',6,.019,true)
    const b=a+TAU/24
    d.face([p(b-.054,.634,.105),p(b,.681,.046),p(b+.054,.634,.105)],edge,'metal')
  }
  disk(.129,.105,.161,copper)
  disk(.083,.158,.179,black)
  disk(.042,.174,.194,edge)
  const sign=cool?1:-1
  const x=sign*.996
  d.rod([x,2.252,.063],[x,3.341,.063],.033,copper,'metal',6)
  d.rod([sign*.612,2.327,.063],[x,2.327,.063],.042,edge,'metal',6)
  for(const v of [2.304,3.212])d.rod([x,v,.063],[x,v+.057,.063],.057,edge,'metal',7)
  d.block(x,2.627,.064,.325,.332,.108,black,'metal',.029)
  d.rod([x,2.792,.093],[x,2.792,.164],.139,edge,'metal',12,.135,true)
  d.rod([x,2.792,.166],[x,2.792,.173],.108,0xe6b877,'lamp',12,.108,true)
  d.rod([x,2.792,.182],[x+.069*sign,2.841,.182],.011,black,'metal',4)
  d.block(0,1.518,.029,.674,.183,.067,black,'metal',.022)
  transfer(d,15,0,1.533,.063,.637,.152,0xfcd7a1)
}
