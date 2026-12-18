import { mix, tint } from './form.js'
import { disc, lettering, stripe } from './coachTrim.js'
import { panel, cloth } from './coachFinish.js'

const dark=0x0c101a,chrome=0x909faf,satin=0x4c5a72,nickel=0xbeb9a6

// The roadster has a separate rolled lid below the folded top. Lay a
// shallow luggage carrier on the real transverse sections. Sample each
// of the pressings at the same angles as the hull so the seam stays put
// on the broad, almost flat crown as well as the descending shoulders.
export function carrier(f,hull,close) {
  const stations=hull.slice(0,5).map(([z,w,b,t])=>{
    const edge=[]
    for(let j=0;j<=5;j++) {
      const a=j*Math.PI/10
      edge.push([w*Math.sin(a)**.64,b+(t-b)*(.5+.5*Math.cos(a)**.64)])
    }
    return {z,at(x){
      const u=Math.abs(x)
      let k=1
      while(k<5&&edge[k][0]<u)k++
      const [a,v]=edge[k-1],[r,y]=edge[k]
      return mix(v,y,(u-a)/(r-a))
    }}
  })
  const top=(x,z,h=0)=>{
    let k=1
    while(k<4&&stations[k].z<z)k++
    const a=stations[k-1],b=stations[k]
    return [x,h+mix(a.at(x),b.at(x),(z-a.z)/(b.z-a.z)),z]
  }
  const half=[[0,-1.524],[.313,-1.524],[.412,-1.541],[.453,-1.599],[.451,-1.677],
    [.418,-2.137],[.381,-2.209],[.301,-2.251],[.191,-2.268],[0,-2.269]]
  const lid=[...half,...half.slice(0,-1).reverse().map(([x,z])=>[-x,z])]
  stripe(f,(x,z)=>top(x,z,.007),lid,.015,dark)
  stripe(f,(x,z)=>top(x*.971,z*.964-.068,.009),lid,.006,chrome)
  const n=close?6:4
  for(const s of [-1,1]) {
    const x=s*.292
    for(const z of [-1.652,-2.139]) {
      const pad=(u,v)=>top(x+u,z+v,.008)
      if(close)disc(f,pad,0,0,.041,.029,dark,10)
      f.sweep([top(x,z,.009),top(x,z,.051)],.021,satin,n,false)
    }
    f.sweep([top(x,-1.611,.02),top(x,-1.638,.054),top(x,-1.676,.063),
      top(x,-2.128,.063),top(x,-2.16,.046),top(x,-2.184,.015)],.012,nickel,n,false)
  }
  for(const z of [-1.675,-1.895,-2.116]) {
    const bar=[-.345,-.302,0,.302,.345].map(x=>top(x,z,Math.abs(x)>.32?.033:.076))
    f.sweep(bar,.012,chrome,n)
    if(close)for(const s of [-1,1])
      f.sweep([top(s*.114,z,.076),top(s*.235,z,.076)],.014,satin,5,false)
  }
}

// A wired edge on the luggage lid follows the rolled deck, including its
// crown. Two chromed butterfly hinges sit high on the pressing.
export function boot(f,c,deck) {
  const nickel=0x798498,steel=0x36425b,shadow=0x100f1a
  const edge=tint(nickel,c.line,.153)
  function spot(x,v,d) {
    const j=Math.min(3,Math.max(0,Math.floor(v)))
    const section=k=>{
      const [z,w,y]=deck[k]
      const u=x/w
      return [y+(k&&k<4?.022*(1-u*u):0),z+(k>1?.037*u*u:0)]
    }
    const [y,z]=section(j),[b,r]=section(j+1)
    return [x,mix(y,b,v-j)+d*(.936-.203*v),mix(z,r,v-j)-d*(.302+.214*v)]
  }
  const half=[[0,.107],[.32,.107],[.413,.145],[.466,.315],[.478,.574],[.478,1],
    [.467,1.45],[.443,2],[.416,2.47],[.359,3],[.281,3.273],[.205,3.314],[0,3.314]]
  // Measure the width of both pinstripes in metres. A short transverse
  // station near the turned lip is roughly twelve centimetres deep.
  const path=[...half,...half.slice(0,-1).reverse().map(([x,v])=>[-x,v])].map(([x,v])=>[x,v*.12])
  stripe(f,(x,t)=>spot(x,t/.12,.007),path,.013,shadow)
  stripe(f,(x,t)=>spot(x*.976,t/.12*.956+.061,.012),path,.007,edge)
  for(const s of [-1,1]){
    const x=s*.241
    const rows=[[.677,.009],[.738,.019],[.955,.023],[1.059,.02],[1.438,.009],[1.514,.004]]
    f.grid(3,rows.length-1,(a,j,i)=>spot(x+(i/1.5-1)*rows[j][1],rows[j][0],i===0||i===3?.008:.023),
      (a,j,i)=>i===1?edge:i===2?nickel:steel,false)
    f.stroke([spot(x-.044,1,.023),spot(x+.044,1,.023)],.011,nickel,7)
    for(const t of [-1,1])f.stroke([spot(x+t*.025,1,.023),spot(x+t*.033,1,.023)],.012,steel,6)
  }
  const at=d=>(x,y)=>spot(x,2.235-6.27*y,d)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=.192-.036*i,y=.021-.013*i
      stripe(f,at(.016),[[s*.025,y-.018],[s*.084,y-.008],[s*x,y]],.009,i?nickel:edge)
    }
  }
  disc(f,at(.021),0,0,.061,.057,steel,18)
  disc(f,at(.026),0,0,.055,.052,c.line,18)
  disc(f,at(.032),0,0,.048,.046,c.wing,16)
  lettering(f,at(.038),c.taxi?'M':'V',0,0,.052,.055,.008,c.line)
  // Fine strokes round the lip of the boot. Break the outer rail into
  // stations along the crown so it follows a rear impact.
  const rim=[[-.301,2.904],[-.264,2.969],[-.144,3],[0,3.005],[.144,3],[.264,2.969],[.301,2.904]]
  f.sweep(rim.map(([x,t])=>spot(x,t,.012)),.005,chrome,5,false)
}

// Dark wool follows the arched floor pressing. Leave a worn edge on
// each ribbed heel pad and a small gaiter around the gear lever.
export function footwell(f,c) {
  const felt=tint(0x110f19,c.seats,.237),binding=tint(0x54404a,c.seats,.326)
  const at=d=>(x,z)=>[x,.594-.043*(Math.abs(x)/.66)**3.44+d,z]
  panel(f,cloth,()=>f.grid(16,2,(a,j,i)=>at(0)(.0826*(i-8),[-.368,.15,.687][j]),felt,false))
  for(const side of [-1,1]){
    const p=d=>(x,z)=>at(d)(side*x,z)
    f.grid(7,2,(a,j,i)=>p(.003)(.135+.061*i,[.234,.424,.627][j]),0x121622,false)
    const edge=[[.132,.605],[.132,.263],[.162,.228],[.347,.228],[.531,.228],[.568,.261],[.568,.605]]
    stripe(f,p(.006),edge,.008,binding)
    stripe(f,p(.006),[[.637,-.227],[.637,.534],[.59,.609]],.009,binding)
    for(let i=0;i<11;i++){
      const x=.161+i*.037
      stripe(f,p(.005),[[x,.272],[x,.597]],.008,i%3?0x292837:0x33313c)
    }
  }
  f.loft([[.591,.074,.079,.302,.018],[.606,.068,.071,.302,.018],[.619,.036,.044,.3,.018],
    [.653,.022,.025,.284,.018]],0x171421,10)
  f.loft([[.621,.04,.045,.296,.018],[.627,.036,.041,.294,.018]],0x594336,10)
}
