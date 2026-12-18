import {TAU,sin,cos} from './draft.js'
import {paint} from './lapidary.js'

const lead=0x243449, brass=0xa75d33, copper=0x783922, gilt=0xe0a265, honey=0xffc278
const green=0x276e66, red=0x6d181f, rose=0xc43d31, cream=0xffe0a7
const sides=[-1,1]

// Hand-beaten panels on each closed bay. Fold the two halves of each
// lozenge up around the raised spine, and use a separate cold enamel inset.
function lozenge(d,x,y,z,half,side,low,mid,high,rise,colors,kind) {
  const a=[x,y+low,z],b=[x+half*side,y+mid,z],c=[x,y+high,z]
  const v=[x,y+mid,z+rise]
  for(const [l,r,i,j] of [[a,b,0,1],[b,c,1,2]]){
    const pts=side>0?[l,r,v]:[r,l,v]
    paint(d,pts,side>0?[colors[i],colors[j],colors[3]]:[colors[j],colors[i],colors[3]],kind)
  }
}

export function cabPanel(d,x,y,z,width) {
  const span=width*.5
  d.block(x,y,z,width,.546,.037,red,'shell',.016)
  for(const t of sides){
    const u=x+t*(span-.02)
    d.rod([u,y,z+.024],[u,y+.562,z+.024],.012,gilt,'brass',5)
    for(const k of sides) {
      const v=y+.274+.249*k
      d.rod([x,v,z+.033],[u,v,z+.033],.012,gilt,'brass',5)
      d.chain([[x+.051*t,v,z+.044],[x+t*span*.729,v-.098*k,z+.041],[u,v-.029*k,z+.034]],.008,brass,'brass',4)
    }
    lozenge(d,x,y,z+.034,span*.69,t,.059,.256,.493,.036,
      t===1?[brass,gilt,cream,gilt]:[copper,brass,gilt,red],'brass')
    lozenge(d,x,y,z+.071,span*.289,t,.156,.256,.346,.018,
      [lead,t<0?honey:green,gilt,green],'shell')
  }
}

// A brake shoe and pin to each leaf. Carriages may reverse their tilt
// around the suspension rod, the two sliding panels stay in that frame.
export function cabHardware(d,y) {
  for(const s of sides)d.at(0,y,0,s===1?0:Math.PI,()=>{
    // The relief is shallower where the two sliders pass the armrests.
    d.block(0,.16,.043,.393,.54,.012,red,'shell',.006)
    for(const t of sides) {
      lozenge(d,0,.154,.05,.164,t,.051,.262,.497,.01,
        t<0?[lead,brass,gilt,honey]:[red,gilt,cream,honey],'brass')
      d.block(t*.195,.169,.049,.015,.523,.017,gilt,'brass',.005)
      for(const k of sides)d.rod([0,.426+k*.246,.054],[t*.18,.426+k*.197,.054],.006,gilt,'brass',5)
      d.ball(t*.149,.743,.046,.023,.023,.018,brass,'brass',6)
    }
    d.block(0,.757,.049,.341,.019,.022,copper,'brass',.007)
  })
}

export function cabinCornice(d,w,z){
  for(const k of sides){
    const x=k*w*.5
    // Fishtail brackets, open at the springing of the curve.
    const p=(u,y,v)=>[x-k*u,-.619-y,z+v]
    for(let i=0;i<7;i++){
      const q=t=>p(.461-.407*cos(t*TAU/28),.46-.417*sin(t*TAU/28),.012)
      d.rod(q(i),q(i+1),.023,brass,'brass',5)
      if(i%2===1){
        const a=q(i)
        d.rod(a,p(.021,.024,.011),.012,i===3?honey:gilt,'brass',4,.018)
      }
    }
    d.rod(p(.07,.069,.057),p(.07,.069,.101),.05,gilt,'brass',8,.037,true)
    if(w>2.1)for(const h of [-.763,-2.171]){
      d.column(x,h,z,.074,.058,copper,'brass',.083,9)
      d.column(x,h+.06,z,.079,.015,gilt,'brass',.082,9)
    }
    for(const t of sides) {
      const u=x+k*.041*t
      d.rod([u,-.831,z+.037],[u,-2.126,z+.037],.009,copper,'brass',4)
    }
  }
  for(let i=-4;i<=4;i++) {
    const x=i*w*.111
    d.column(x,-.679,z+.05,.043,.091,copper,'brass',.032,7)
    d.ball(x,-.678,z+.048,.026,.042,.028,i%2?honey:cream,'shade',7)
  }
  d.block(0,-.491,z+.049,w,.038,.132,copper,'brass',.017)
  d.block(0,-.444,z+.053,w-.039,.037,.091,gilt,'brass',.012)
}

export function cabinDome(d){
  for(let j=0;j<24;j++){
    const p=(u,r,y)=>[cos(u*TAU/24)*r*1.099,y,sin(u*TAU/24)*r*.889]
    paint(d,[p(j,.316,-.748),p(j+1,.316,-.748),p(j+1,.95,-.679),p(j,.95,-.679)],
      [j%2?red:copper,j%2?rose:brass,cream,honey],'shell')
    d.rod(p(j,.278,-.747),p(j,.963,-.693),.015,gilt,'brass',5,.008)
  }
  // A luminous hoop sits between the grille and the burner.
  d.column(0,-.776,0,.297,.079,copper,'brass',.331,24)
  d.ring(0,-.783,0,.257,.014,honey,'shade',24)
  for(const s of sides){
    for(const t of sides) {
      const p=(x,y,z)=>[s*x,y,t*z]
      d.rod(p(.287,-.221,.631),p(1.04,-.425,.815),.031,brass,'brass',5)
      d.rod(p(.131,-.018,.42),p(.73,-.376,.842),.056,lead,'metal',5)
      d.rod(p(.069,-.171,.303),p(1.302,-.468,.466),.022,copper,'brass',5)
    }
  }
  for(const s of sides)d.rod([0,0,s*.754],[0,0,s*.853],.261,brass,'brass',14,.273,true)
}
