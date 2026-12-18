export { createDriversSeat as createCockpit } from './walnut.js'
import { abs, cos, sin } from './form.js'
import { stripe, disc, rim } from './coachTrim.js'
import { pace, meter, clockFace, auxiliary, casing, binnacle } from './instrumentMounts.js'

const nickel=0x92999f,ivory=0xffdda2,steel=0x465373,black=0x111421

// The exterior pressing lives behind the close kit. Keep the crown, meter
// box, central dial and lower knobs visible through an open driver's door.
export function fascia(f,c={}) {
  const wood=c.taxi?0x321f20:c.open?0x152a3e:0x4c251e
  const edge=c.open?nickel:0xb88b55
  const rings=[[1,.067,black],[1,.01,wood],[.996,0,edge],[.948,-.001,wood],[0,-.001,wood]]
  const axis=(a,e)=>Math.sign(a)*abs(a)**e
  f.grid(40,4,(a,j)=>{
    const [k,z]=rings[j],x=.016+.624*k*axis(sin(a),.296)
    return [x,.903+.139*k*axis(cos(a),.424),.481+.06*x*x+z]
  },(a,j)=>rings[j][2])
  function dial(place,r,needle,speed=false) {
    const rows=[[r,-.13,wood],[r,-.036,steel],[.93*r,-.022,edge],[.818*r,-.026,black]]
    f.grid(speed?24:16,3,(a,j)=>place(rows[j][0]*sin(a),rows[j][0]*cos(a),rows[j][1]),
      (a,j)=>rows[j][2])
    const at=d=>(u,v)=>place(u,v,d)
    disc(f,at(-.026),0,0,r*.829,r*.829,black,speed?24:16)
    const mark=(a,t)=>[r*t*sin(a),r*t*cos(a)]
    const count=speed?24:8
    for(let i=0;i<=count;i++) {
      const a=(2*i/count-1)*(speed?2.29:1.8)
      stripe(f,at(-.024),[mark(a,i%4?.65:.522),mark(a,.765)],.0026,ivory)
    }
    stripe(f,at(-.021),[[0,0],mark(needle,.648)],.003,0xe8602b)
  }
  const crown=[[.86,-.146,wood],[.947,-.067,wood],[.957,-.041,edge],[.903,-.038,wood],[0,-.038,wood]]
  f.grid(26,crown.length-1,(a,j)=>{
    const p=binnacle(a,crown[j][0],crown[j][1])
    p[1]-=j===0?.077:j===1?.014:0
    return p
  },(a,j)=>crown[j][2])
  for(const s of [-1,1])for(let i=0;i<3;i++) {
    const v=-.009-.009*i
    stripe(f,(u,y)=>pace(s*u,y,-.036),[[.069,v],[.102-.005*i,v+.006]],.003,edge)
  }
  // A small reveal around the lower vent and the passenger's locker.
  const strip=d=>(x,y)=>[x,y,.48+.06*x*x-d]
  stripe(f,strip(.006),rim(-.444,.903,.142,.089,.019),.005,edge)
  stripe(f,strip(.006),rim(.33,.833,.114,.043,.013),.004,edge)
  for(let i=-3;i<=3;i++)stripe(f,strip(.006),[[.235,.833+i*.01],[.425,.833+i*.01]],.005,i?steel:edge)
  f.sweep([[-.493,.926,.495],[-.485,.926,.474],[-.402,.926,.468],[-.396,.926,.494]],.006,edge,6)
  disc(f,strip(.007),-.445,.957,.012,.012,edge,10)
  for(const s of [-1,1])disc(f,strip(.006),.329+.162*s,.832,.014,.014,s>0?edge:nickel,10)
  dial(pace,.069,-2.29,true)
  for(let i=0;i<3;i++)dial(auxiliary[i],.053,[.65,.242,.189][i])
  if(!c.taxi) {
    dial(clockFace,.069,-.7)
    stripe(f,(u,v)=>clockFace(u,v,-.02),[[0,0],[0,.033]],.004,ivory)
  }
  else {
    casing(f,meter,.106,.068,.017,[[0,-.13,black],[0,-.047,steel],[-.005,-.036,edge],[-.011,-.034,black]],2)
    const label=(x,y)=>meter(x,y,-.03)
    stripe(f,label,[[-.06,.039],[.061,.039]],.007,edge)
    stripe(f,label,rim(0,0,.083,.026,.005),.003,edge)
    for(let i=-2;i<=2;i++)stripe(f,label,[[i*.028,-.014],[i*.028,.014]],.014,ivory)
    f.stroke([meter(.056,.063,-.069),meter(.065,.077,-.067),meter(.087,.085,-.054)],.0047,nickel,5)
    f.oval(...meter(.089,.086,-.056),.01,.007,.008,0x78201a,7,3)
  }
}
