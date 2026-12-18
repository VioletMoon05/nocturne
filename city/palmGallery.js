import {Draft,TAU,cos,sin} from './draft.js'
import {paint} from './lapidary.js'
import {pierSurfaces} from './riverMetal.js'

const zinc=0x344057, blue=0x122137
const copper=0x87412f, brass=0xac683a, edge=0xf1aa64
const sea=0x136266, leaf=0x3e9289, mint=0x85d4bd
const honey=0xffbe6f, milk=0xffeac6
const sides=[-1,1]

// An elevated garden arcade bows out into the light on the west return.
// The roadway below remains unobstructed. Every bay, including its soffit,
// follows the same plan curve rather than overlapping straight boxes.
const steps=14,level=13.67
function point(t,u,h){
  const a=Math.PI*t
  const x=-137.18+7.45*sin(a), z=-132.65+25.3*t
  const yaw=Math.atan2(7.45*Math.PI*cos(a),25.3)
  return [x+u*cos(yaw),level+h,z-u*sin(yaw)]
}
function casing(d,i){
  const p=(t,u,h)=>point((i+t)/steps,u,h)
  const y=(j)=>-4.914+4.165*Math.sqrt(Math.max(.002,1-(2*j/steps-1)**2))
  for(const v of [-.259,.068]){
    const s=v<0?1:-1
    d.face([p(0,-1.81*s,v),p(0,1.81*s,v),p(1,1.81*s,v),p(1,-1.81*s,v)],blue,'shell')
  }
  for(let k=-2;k<=2;k++){
    const u=k*.649
    const c=Math.abs(k)===2?brass:k?zinc:sea
    d.rod(p(0,u,-.318),p(1,u,-.318),.081,c,'brass',6)
  }
  d.rod(p(0,-1.938,-.267),p(0,1.938,-.267),.171,zinc,'metal',8)
  for(const s of sides){
    const u=1.813*s
    const v=(t,h,offset=0)=>p(t,u+offset*s,h)
    const edge0=y(i),edge1=y(i+1)
    d.face([v(0,-.316),v(1,-.316),v(1,.831),v(0,.831)],blue,'shell')
    d.face([v(0,3.202),v(1,3.202),v(1,3.56),v(0,3.56)],sea,'shell')
    for(const [h,w,c,m]of [[-.216,.123,brass,'brass'],[.033,.05,edge,'inlay'],[.826,.093,copper,'brass'],[.951,.042,honey,'inlay'],[3.239,.138,brass,'brass'],[3.453,.039,mint,'shade']])
      d.rod(v(0,h,.085),v(1,h,.085),w,c,m,7)
    d.rod(v(0,edge0),v(1,edge1),.187,sea,'brass',8)
    d.rod(v(0,edge0-.124,.136),v(1,edge1-.124,.136),.062,brass,'brass',6)
    d.rod(v(0,edge0+.171),v(0,-.274),.092,zinc,'metal',7)
    if(edge0< -1.104||edge1< -1.104){
      d.rod(v(.5,(edge0+edge1)*.5),v(0,-.291),.036,brass,'brass')
      d.rod(v(.5,(edge0+edge1)*.5),v(1,-.291),.036,brass,'brass')
    }
    // Fanlights, turned mullions and hammered brass leaves.
    d.rod(v(0,.37),v(0,3.374),.086,sea,'metal',7)
    d.rod(v(0,.938,.084),v(0,3.101,.084),.027,edge,'inlay')
    d.rod(v(.5,.831),v(.5,3.193),.037,brass,'brass')
    for(const f of sides){
      const a=.5+.5*f
      d.chain([v(a,1.959),v(.5+.393*f,2.611),v(.5,3.078)],.047,brass,'brass',7)
      d.chain([v(a,2.482),v(.5+.203*f,3.129)],.021,mint,'shade',5)
      paint(d,[v(.5,.121,.059),v(.5+f*.419,.654,.059),v(.5+f*.107,.524,.12)],[brass,leaf,edge],'inlay')
    }
    d.ball(...v(.5,.472,.137),.084,.211,.084,i%2?milk:mint,'shade',7)
    for(let k=0;k<3;k++)d.ball(...v((k+.5)/3,-.096,.142),.047,.062,.039,honey,'shade',5)
    if(i%2){
      const a=v(0,3.489),b=v(0,4.291)
      d.rod(a,b,.054,brass,'brass',6)
      d.ball(...b,.124,.214,.124,i%4===1?mint:milk,'shade',8)
    }
  }
  // A shallow barrel vault over the two strings of lamps. The inlaid
  // ribs are physical so they read even directly under the bridge.
  const pane=(t,k)=>p(t,1.859*cos(Math.PI*k/6),3.553+.939*sin(Math.PI*k/6))
  for(let k=0;k<6;k++){
    paint(d,[pane(0,k),pane(1,k),pane(1,k+1),pane(0,k+1)],
      [sea,leaf,i%2?blue:sea,blue],'shell')
    d.rod(pane(0,k),pane(0,k+1),.073,brass,'brass')
    d.rod(pane(0,k),pane(1,k),.038,zinc,'metal')
  }
  if(i%2===0){
    d.rod(p(.5,0,4.457),p(.5,0,3.068),.043,brass,'metal')
    d.ball(...p(.5,0,2.913),.413,.329,.413,honey,'shade',9)
    d.ball(...p(.5,0,2.722),.199,.413,.199,milk,'shade',9)
    d.ring(...p(.5,0,2.968),.438,.034,brass,'brass',12)
    d.ball(...p(.5,0,2.146),.057,.179,.057,edge,'brass',7)
  }
  return p
}

function chandelier(d) {
  d.at(-129.73,level, -120,0,()=>{
    d.column(0,-1.232,0,.352,.874,brass,'brass',.846,9)
    d.column(0,-1.788,0,.179,.58,sea,'brass',.297,9)
    d.column(0,-2.94,0,.346,1.329,milk,'shade',.72,12)
    for(let k=0;k<12;k++){
      const a=TAU*k/12
      const p=(r,h)=>[r*sin(a),h,r*cos(a)]
      const u=p(1.026,-1.654),v=p(.277,-3.136)
      d.chain([p(.255,-1.322),u,p(.838,-2.337),v,p(.226,-3.286)],.052,brass,'brass')
      paint(d,[u,p(.669,-1.742),p(.337,-2.847)],[leaf,mint,k%2?edge:sea],'inlay')
      d.rod(p(.547,-2.057),p(.411,-2.882),.036,honey,'shade')
    }
    for(const [h,r]of [[-1.743,.811],[-3.087,.337],[-3.176,.303]])d.ring(0,h,0,r,.073,copper,'brass',12)
    d.ball(0,-3.412,0,.133,.296,.133,mint,'shade',8)
  })
}

export function palmGallery(ctx){
  const d=new Draft(pierSurfaces(ctx),'Vander • hanging gallery')
  for(let i=0;i<steps;i++){
    const p=casing(d,i)
    const [x,,z]=p(.5,0,0)
    ctx.nav.air(x,level-4.99,z,6.274,9.776,6.274)
  }
  chandelier(d)
  const group=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:group,x:-131,z:-120,range:71})
  ctx.updates.push(()=>{
    const v=ctx.camera.position
    group.visible=(v.x+132)**2+(v.z+120)**2+(v.y-level)**2<183**2
  })
}
