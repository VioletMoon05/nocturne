import { abs, cos, mix, sin, tint } from './form.js'
import { cabinetDoor, coachBezel } from './coachMarquetry.js'
import { fluting } from './coachInlay.js'
import { stripe, disc, rim } from './coachTrim.js'
import { pace, mount, casing, binnacle } from './instrumentMounts.js'

const steel=0x414b5f,nickel=0x8d97a2,ebony=0x110f17,black=0x070c14
const ivory=0xead7a5,brass=0xb98c54
const sides=[-1,1]
const zAt=(x,y=.832)=>.429+.057*x*x+.171*(y-.832)

// Case, polished wire, padded scuttle, wheel, horn button.
export const finishes=[
  {case:0x723622,edge:brass,pad:0x441d20,rim:0x6b301d,boss:0x661824},
  {case:0x382220,edge:0xc59148,pad:0x211c21,rim:0x211a15,boss:0xae6219},
  {case:0x183651,edge:0xa2abb1,pad:0x1d2837,rim:0xe5cca2,boss:0x104b62},
  {case:0x401a1f,edge:0x9e7a4a,pad:0x27151b,rim:0x201a1b,boss:0x831a27}
]

function pressings(f,paint) {
  const axis=(a,e)=>Math.sign(a)*abs(a)**e
  const panel=(a,k=1,d=0)=>{
    const x=.654*k*axis(sin(a),.285)
    const y=.888+.16*k*axis(cos(a),.396)
    return [x,y,zAt(x,y)+d]
  }
  f.atlas(paint===finishes[2]?15:1).grid(56,6,(a,j)=>panel(a,j/6),paint.case)
  const lip=[[1,.001,paint.case],[1.004,.008,paint.case],[1.006,.064,ebony],[.99,.183,ebony]]
  f.grid(56,3,(a,j)=>panel(a,...lip[j]),(a,j)=>lip[j][2])
  f.atlas(2)
  const bead=[[1.004,.003,steel],[1,-.003,paint.edge],[.993,-.002,paint.edge],
    [.974,-.0014,black],[.961,-.0017,nickel],[.954,-.0016,black]]
  f.grid(56,bead.length-1,(a,j)=>panel(a,...bead[j]),(a,j)=>bead[j][2])
  // The padded top has a rolled undercut, a welt and shallow air slots
  // running along the foot of each windscreen pane.
  const profile=[[.44,1.036],[.444,1.052],[.454,1.063],[.48,1.075],
    [.519,1.081],[.61,1.084],[.672,1.079],[.69,1.063]]
  const point=(x,j)=>[x,profile[j][1]-.026*x*x,profile[j][0]+(.157-j*.024)*x*x]
  f.atlas(11).grid(32,7,(a,j,i)=>point((i-16)*.0407,j),
    (a,j)=>tint(paint.pad,black,j<2?.57:j===3?.23:.076),false)
  for(const [j,r,c] of [[2,.0034,paint.edge],[4,.0021,0x835d3c]]) {
    f.atlas(2).sweep(Array.from({length:33},(_,i)=>point((i-16)*.0407,j)),r,c,5,false,[0,0,1])
  }
  for(const s of sides) {
    const at=d=>(x,z)=>[s*x,1.0845-.026*x*x+d,z+.04*x*x]
    const start=s<0?.129:.467,end=s<0?.524:.588
    for(let j=0;j<3;j++){
      const z=.577+j*.0147
      const path=Array.from({length:7},(_,i)=>[mix(start+j*.011,end-j*.01,i/6),z])
      stripe(f.atlas(2),at(0),path,.0104,black)
      stripe(f,at(.001),path.map(([x,z])=>[x,z+.004]),.0012,nickel)
    }
  }
}

// A wing-shaped nacelle around the speed indicator. The back slopes down
// to the screen. It sits entirely below the sight line over the wheel.
function hood(f,paint) {
  const trim=[[1,-.013,ebony],[1,-.006,steel],[.976,-.001,paint.edge],[.954,.001,paint.case],[0,.001,paint.case]]
  f.atlas(2).grid(48,4,(a,j)=>binnacle(a,trim[j][0],trim[j][1]),(a,j)=>trim[j][2])
  f.atlas(11).grid(48,4,(a,j)=>{
    const t=j*.25,p=binnacle(a,1-.11*t*t,-.009)
    return [p[0],p[1]-.021*t-.103*t*t,p[2]+.162*t]
  },(a,j)=>tint(paint.pad,ebony,.083+j*.112))
  for(const s of sides) {
    const at=(u,v)=>pace(s*u,v,.0024)
    for(let i=0;i<3;i++) {
      const t=i*.01
      stripe(f.atlas(2),at,[[.079,-.013-t],[.101-t*.31,-.012-t],[.112-t*.47,-.006-t]],.0023,paint.edge)
    }
    // Glass telltales within the driver's normal sight line.
    disc(f.atlas(2),at,.103,-.027,.0067,.0067,paint.edge,12)
    f.atlas(12).oval(...pace(s*.103,-.027,.0031),.0049,.0049,.0034,s<0?0xf53a1c:0xffbf45,10,4)
  }
}

function controls(f,paint,variant) {
  // Pull switches, knurled collars and the little Bakelite row below the
  // clock. The centre key has an ivory crown.
  const edge=paint.edge
  for(let i=0;i<5;i++) {
    const place=mount(.003-i*.061,.818,zAt(.003-i*.061)-.002,.24,.149)
    const rings=[[.02,-.006,black],[.02,.002,steel],[.018,.006,edge],[.012,.007,black],
      [.009,.01,nickel],[.009,.023,nickel],[.016,.024,ebony],[.017,.032,black],
      [.016,.04,ebony],[.013,.043,edge],[.011,.044,i===2?ivory:black]]
    f.atlas(2).grid(12,rings.length-1,(a,j,k)=>{
      const r=rings[j][0]+(j===7&&k%2?.0013:0)
      return place(sin(a)*r,cos(a)*r,rings[j][1])
    },(a,j)=>rings[j][2],true,true)
    stripe(f, (u,v)=>place(u,v,.0448),[[0,.004],[0,.01]],.00175,i===2?black:ivory)
  }
  // Passenger stowage door with an inset escutcheon and swinging bow.
  const latch=mount(-.455,.895,zAt(-.455,.895)-.003,.168,-.052)
  if(variant===1) {
    const at=d=>(u,v)=>latch(u,v,d)
    for(const [w,h,c] of [[.159,.103,ebony],[.155,.098,edge],[.151,.095,ebony]]) {
      stripe(f.atlas(2),at(.002),rim(0,0,w,h,.015),c===ebony?.004:.0018,c)
    }
    f.stroke([latch(-.057,.028,.003),latch(-.051,.028,.016),latch(-.036,.028,.025),
      latch(.036,.028,.025),latch(.051,.028,.016),latch(.057,.028,.003)],.0058,edge,8)
    for(const [d,r,c] of [[.003,.016,edge],[.004,.012,steel],[.005,.004,black]])disc(f,at(d),0,.066,r,r,c,12)
    stripe(f,at(.005),[[0,.067],[0,.058]],.003,black)
    for(let i=0;i<3;i++)for(const s of sides)stripe(f,at(.003),[[.014*s,-.045-i*.007],[s*(.098-i*.019),-.037-i*.009]],.0025,edge)
  } else cabinetDoor(f,latch,paint,variant)
  // A recessed metal grille sits below the steering shaft.
  const radio=mount(.33,.82,.43,.169,.035)
  casing(f.atlas(2),radio,.118,.044,.014,[[0,-.006,black],[0,.002,edge],[-.003,.004,black]],2)
  for(let i=-3;i<=3;i++) {
    const x=.101-.0045*abs(i)
    stripe(f,(u,v)=>radio(u,v,.005),[[-x,i*.01],[x,i*.01]],.0042,i?steel:edge)
  }
  for(const s of sides) {
    const x=.33+.159*s,y=.833,z=zAt(x)
    f.atlas(2).sweep([[x,y,z+.006],[x,y,z-.007]],.018,nickel,12)
    disc(f,(u,v)=>[x-u,y+v,z-.008],0,0,.013,.013,s>0?edge:black,12)
    stripe(f,(u,v)=>[x-u,y+v,z-.009],[[0,-.008],[0,.008]],.003,s>0?black:nickel)
  }
}

function mullions(f,variant,edge) {
  const h=variant===3?1.736:variant===1?1.672:1.566
  f.atlas(2)
  for(const s of sides) {
    const post=(t,u=0,d=0)=>[s*(.661-.093*t+u),mix(1.066,h-.01,t),.687-.287*t+d]
    f.sweep([post(0),post(1)],.009,ebony,8)
    f.sweep([post(0,-.006,-.004),post(1,-.006,-.004)],.003,edge,6)
    for(const t of [.082,.917]){
      f.oval(...post(t,-.001,-.009),.006,.006,.003,nickel,8,3)
      f.stroke([post(t-.006,-.004,-.012),post(t+.006,.002,-.012)],.001,black,4)
    }
    const glass=(t,u=0,d=0)=>[s*(.008+u),mix(1.084,h+.016,t),.743-.307*t+d]
    f.stroke([glass(0),glass(1)],.0029,nickel,5)
    f.stroke([glass(.021),glass(.048,0,-.013),glass(.062,0,-.009)],.004,edge,6)
  }
}

export function carriage(f,variant) {
  const paint=finishes[variant]
  pressings(f,paint)
  hood(f,paint)
  coachBezel(f,variant,paint)
  fluting(f,paint,variant)
  controls(f,paint,variant)
  mullions(f,variant,paint.edge)
}
