import { Form, TAU, sin, cos, tint } from './form.js'
import { stripe, disc, lettering } from './coachTrim.js'
import { panel, bright } from './coachFinish.js'
import { finishes } from './coachCabinet.js'
import { coachWheel } from './coachWheel.js'

const black=0x0b0e19,steel=0x3b475e,nickel=0x9ca7b5,ivory=0xe9d19e

// Use the same five pull switches as the eye-level cabinet. Their entire
// travel sits behind that kit when it is fitted to the car.
export function controls(f,variant) {
  const {edge,rim}=finishes[variant]
  for(let i=0;i<5;i++){
    const x=.003-.061*i,y=.818,z=.48+.06*x*x
    const rings=[[.02,.007,steel],[.02,-.004,edge],[.009,-.009,black],[.009,-.023,nickel],
      [.017,-.024,black],[.017,-.035,black],[.014,-.038,edge],[.011,-.039,i===2?ivory:black]]
    panel(f,bright,()=>f.grid(8,rings.length-1,(a,j)=>{
      const [r,d]=rings[j]
      return [x+r*sin(a),y+r*cos(a),z+d]
    },(a,j)=>rings[j][2],true,true))
    stripe(f,(u,v)=>[x+u,y+v,z-.04],[[0,.003],[0,.01]],.0028,i===2?black:ivory)
  }
  f.sweep([[.329,.787,.542],[.329,1.016,.359]],.038,black,10)
  // Polished ferrule and a small ivory shift pattern set into the crown.
  panel(f,bright,()=>{
    f.sweep([[.004,.552,.302],[.018,.789,.207]],.012,nickel,7,false)
    const lever=[[.736,.012,steel],[.742,.015,edge],[.754,.015,edge],[.761,.019,black],
      [.777,.031,rim],[.794,.036,rim],[.81,.032,rim],[.82,.025,edge],[.823,.02,black]]
    f.loft(lever.map(([y,r])=>[y,r,r,.207-.29*(y-.792),.018]),(a,j)=>lever[j][2],10)
  })
  const at=(x,z)=>[.018+x,.824,.198+z]
  for(const x of [-.008,.008])stripe(f,at,[[x,-.01],[x,.01]],.0027,ivory)
  stripe(f,at,[[-.008,0],[.008,0]],.0027,ivory)
}

// Fixed grip and column coordinates are shared by the moving hands and
// the driver's wheel. The street version keeps the front and rear visible
// on a single rotating surface, including in the open car.
export function steering(variant) {
  const f=new Form()
  if(variant!==1)return coachWheel(f,variant,finishes[variant],false)
  const {edge,rim,boss}=finishes[variant]
  const onRim=(a,t,w=.0145)=>{
    const r=.207+w*sin(t)
    return [r*sin(a),r*cos(a),w*cos(t)]
  }
  f.grid(32,8,(a,j)=>onRim(a,TAU*j/8),(a,j)=>tint(rim,black,j===1||j===7?.29:.035))
  f.grid(32,1,(a,j)=>onRim(a,-1.98+.31*j,.0151),edge)
  for(let k=0;k<8;k++){
    const angle=TAU*(k+.5)/8
    f.grid(6,1,(t,j)=>onRim(angle+.043*(j-.5),t,.016),edge)
  }
  for(const a of [Math.PI,1.296,-1.296]){
    const at=(r,u=0,z=0)=>[r*sin(a)+u*cos(a),r*cos(a)-u*sin(a),z]
    const profile=[[.043,.032],[.094,.022],[.165,.015],[.201,.022]]
    f.grid(6,3,(t,j)=>at(profile[j][0],profile[j][1]*sin(t),.007*cos(t)),rim)
    for(const s of [-1,0,1])
      f.grid(1,3,(a,j,i)=>at(profile[j][0],profile[j][1]*.68*s+.005*(i-.5),-.008),s?nickel:edge,false)
    for(const r of [.063,.181])f.sweep([at(r,-.016,-.008),at(r,.016,-.008)],.0037,r<.1?nickel:edge,5)
  }
  const hub=[[.035,.025,steel],[.056,.008,nickel],[.061,-.009,edge],[.055,-.018,black],
    [.054,-.025,steel],[.051,-.033,nickel],[.045,-.038,edge],[.04,-.04,black],
    [.037,-.041,boss],[.001,-.046,boss]]
  f.grid(18,hub.length-1,(a,j)=>[hub[j][0]*sin(a),hub[j][0]*cos(a),hub[j][1]],(a,j)=>hub[j][2])
  const press=d=>(x,y)=>[-x,y,-.0462+.112*Math.hypot(x,y)-d]
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)
      stripe(f,press(.001),[[s*.017,.008-j*.006],[s*(.034-j*.004),.012-j*.007]],.003,edge)
  }
  disc(f,press(.003),0,0,.02,.02,edge,14)
  disc(f,press(.004),0,0,.017,.017,black,14)
  lettering(f,press(.005),'M',0,0,.019,.02,.0036,ivory)
  return f.surface()
}
