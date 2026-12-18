import { abs, cos, max, mix, sin, TAU, tint } from './form.js'
import { disc, lettering, stripe } from './coachTrim.js'

const steel=0x445061,silver=0xb3bec7,pewter=0x718090
const black=0x10121b,ivory=0xffdfa4,bronze=0x795032
const sides=[-1,1]

// Positive radius runs out from the column. At either side of the wheel
// the spoke rises over the small gauges, then drops below the fingers.
const spoke=side=>side?(r,y,z)=>[r*side,y,z]:(r,y,z)=>[y,-r,z]
const stamp=z=>(x,y)=>[-x,y,z]

// A turned housing. The rear shoulder meets the steering shaft in both
// models, even when the horn button is narrower than the shaft.
function housing(f,n,rows) {
  f.atlas?.(2)
  f.grid(n,rows.length-1,(a,j)=>[rows[j][0]*sin(a),rows[j][0]*cos(a),rows[j][1]],(a,j)=>rows[j][2])
}

function screw(f,x,y,z,r) {
  disc(f,stamp(z),x,y,r,r,silver,10)
  stripe(f,stamp(z-.0006),[[x-.59*r,y-.34*r],[x+.59*r,y+.34*r]],.29*r,steel)
}

// Five spring wires spread out above each side dial. The seven wires
// under the horn open into a much wider fan at the foot of the wheel.
function velour(f,{edge,boss},close) {
  const fan=[[.036,.007,.006,-.009],[.058,.018,.009,-.008],
    [.104,.037,.017,-.005],[.146,.039,.023,-.004],
    [.166,.033,.026,-.004],[.184,.016,.02,-.003],[.2,.007,.019,-.002]]
  const foot=[[.037,0,.008,-.009],[.061,0,.014,-.008],[.121,0,.028,-.005],
    [.174,0,.043,-.003],[.2,0,.048,-.002]]
  f.atlas?.(2)
  for(const s of [-1,1,0]) {
    const at=spoke(s),profile=s?fan:foot
    const line=close?profile:s?[fan[0],fan[2],fan[4],fan[6]]:[foot[0],foot[4]]
    const n=s||!close?2:3
    for(let j=-n;j<=n;j++) {
      const t=j/n
      const wires=line.map(([r,y,w,z])=>at(r,y+t*w,z+(t*t-1)*.0018))
      f.sweep(wires,j?.00195:.00267,j?silver:edge,close?5:3,false,[0,0,1])
    }
    for(const k of [1,profile.length-2]) {
      const [r,y,w,z]=profile[k]
      // Rolled ferrules tie the wires together at the two ends.
      f.sweep([at(r,y-w-.004,z-.001),at(r,y+w+.004,z-.001)],.0045,bronze,close?7:4,true,[0,0,1])
      if(close)for(const d of [-.002,.002]) {
        f.sweep([at(r+d,y-w-.003,z-.005),at(r+d,y+w+.003,z-.005)],.0014,edge,5,false)
      }
    }
  }
  const rows=[[.036,.021,steel],[.046,.005,steel],[.05,-.006,edge],
    [.049,-.013,silver],[.043,-.019,steel],[.043,-.024,black],
    [.041,-.031,edge],[.037,-.033,ivory],[.034,-.033,bronze],[.031,-.035,black]]
  housing(f,close?40:16,close?rows:rows.filter((_,i)=>i!==3&&i!==5&&i!==7))
  f.atlas?.(3,0,0,.032)
  disc(f,stamp(-.035),0,0,.0312,.0312,boss,close?40:16)
  f.atlas?.(2)
  for(const s of sides){
    // A pair of swept, stepped wings form the coachbuilder's letter.
    stripe(f,stamp(-.036),[[0,-.019],[s*.014,.009],[s*.026,.014]],.0032,edge)
    if(close)for(let j=0;j<2;j++) {
      stripe(f,stamp(-.036),[[s*(.014-j*.003),.002-j*.006],
        [s*(.025-j*.004),.006-j*.006]],.00175,ivory)
    }
  }
  // A garnet cut in four planes sits proud of its gold setting.
  const diamond=[[0,.023],[.008,.011],[0,-.001],[-.008,.011]]
  f.patch(diamond.map(([x,y])=>[-x,y,-.036]),edge)
  for(let i=0;i<4;i++){
    const facet=([x,y])=>[-x*.77,.011+(y-.011)*.77,-.0367]
    f.patch([facet(diamond[i]),facet(diamond[(i+1)%4]),[0,.011,-.041]],
      [0xf45339,0x851222,0xad162b,0xff9b66][i])
  }
}

// Each pressed arm has three open bores in a continuous tapered sheet.
// Map the perimeter of a cell onto a circle, then roll its lip inward.
// The sheet's reverse face closes against the inside of the bore.
function opalArm(f,side,close) {
  const at=spoke(side),rim=0xd0d8d8,plate=0x889dad
  const stations=[[.035,.009,.033,-.011],[.098,.036,.026,-.008],
    [.146,.037,.022,-.006],[.199,.006,.015,-.004]]
  const section=close?[[true,0,0,plate],[false,.0023,0,rim],[false,0,.0018,steel],
    [false,0,.006,black],[true,0,.006,pewter]]:
    [[true,0,0,plate],[false,.0023,0,rim],[false,0,.006,steel]]
  for(let k=0;k<3;k++) {
    const n=close?k===2?12:16:8
    const p=stations[k],q=stations[k+1],radius=[.0148,.0118,.0094][k]
    const centre=.5*(p[0]+q[0])
    f.grid(n,section.length-1,(a,j)=>{
      const [outer,lip,d]=section[j]
      if(n===12)a+=Math.PI/4
      const u=cos(a),v=sin(a),m=1/max(abs(u),abs(v))
      const x=outer?centre+u*m*(q[0]-p[0])*.5:centre+u*(radius+lip)
      const t=(x-p[0])/(q[0]-p[0])
      const y=side?mix(p[1],q[1],outer?t:.5):0
      const w=outer?mix(p[2],q[2],t)*m:radius+lip
      return at(x,y+v*w,mix(p[3],q[3],t)+d)
    },(a,j)=>section[j][3])
  }
  // Two pinched edges follow the shoulder down to the ivory.
  for(const s of sides)f.grid(close?2:1,3,(a,j,i)=>{
    const [r,h,w,z]=stations[j]
    const bead=close&&i===1
    return at(r,(side?h:0)+s*(w+(bead?.0016:0)),z+(bead?.0017:i?.006:0))
  },(a,j,i)=>i?steel:rim,false)
}

function opal(f,{boss},close) {
  f.atlas?.(2)
  for(const s of [-1,1,0])opalArm(f,s,close)
  const rows=[[.037,.021,steel],[.05,.002,pewter],[.051,-.01,silver],
    [.048,-.018,steel],[.046,-.021,black],[.044,-.023,silver],
    [.032,-.024,silver],[.029,-.026,steel],[.027,-.03,black]]
  housing(f,close?36:14,close?rows:rows.filter((_,i)=>i!==3&&i!==5))
  if(close)for(let i=0;i<6;i++){
    const a=i*TAU/6
    const x=.038*sin(a),y=.038*cos(a)
    disc(f,stamp(-.0245),x,y,.0041,.0041,steel,8)
    screw(f,x,y,-.025,.0031)
  }
  f.atlas?.(3,0,0,.028)
  disc(f,stamp(-.03),0,0,.0273,.0273,boss,close?36:14)
  // The open car's cabochon has a high crown and a narrow silver bezel.
  f.atlas?.(2)
  const bands=[[.015,.021,-.0306,steel],[.014,.02,-.032,silver],
    [.012,.018,-.033,0x164253],[.008,.014,-.038,0x3fabb8],[.0001,.0001,-.04,0xa8f9e6]]
  f.grid(close?20:8,4,(a,j)=>[sin(a)*bands[j][0],cos(a)*bands[j][1],bands[j][2]],(a,j)=>bands[j][3])
}

// The mail coach has a stiff two-arm casting. A fluted spine runs
// between the two mounting screws on each black rubber arm.
function post(f,{edge,rim,boss},close) {
  const profile=[[.041,.006,.03,.004],[.076,.026,.029,-.002],
    [.114,.039,.024,-.004],[.147,.037,.021,-.003],[.181,.017,.018,0],[.2,.003,.018,0]]
  const round=v=>Math.sign(v)*abs(v)**.47
  for(const side of sides){
    const at=spoke(side)
    f.atlas?.(14)
    f.grid(close?12:6,5,(a,j)=>{
      const [r,h,w,z]=profile[j]
      return at(r,h+w*round(sin(a)),z+.009*round(cos(a)))
    },rim)
    f.atlas?.(2)
    for(const s of [-1,0,1]) {
      const path=profile.map(([r,h,w,z])=>at(r,h+s*w*.61,z-(s?.008:.009)))
      if(close)f.sweep(path,s?.00185:.0036,s?pewter:edge,6,false,[0,0,1])
      else f.grid(1,5,(a,j,i)=>{
        const [x,y,z]=path[j]
        return [x,y+(i-.5)*(s?.003:.006),z-.001]
      },s?pewter:edge,false)
    }
    if(close)for(const j of [1,4]){
      const [r,h,,z]=profile[j]
      disc(f,stamp(z-.013),side*r,h,.008,.008,bronze,10)
      screw(f,side*r,h,z-.0136,.0054)
    }
  }
  // Broad chamfered push plate in a dark cast socket.
  const corners=[[1,.5],[.73,1],[-.73,1],[-1,.5],[-1,-.5],[-.73,-1],[.73,-1],[1,-.5]]
  const rows=[[.036,.034,.024,steel],[.058,.043,.003,steel],[.066,.045,-.008,black],
    [.065,.044,-.019,pewter],[.061,.041,-.022,black],[.058,.039,-.022,black],
    [.055,.036,-.026,edge],[.051,.032,-.027,edge],[.049,.03,-.027,black],
    [.046,.028,-.03,black],[.043,.026,-.033,boss]]
  f.atlas?.(2)
  f.grid(8,rows.length-1,(a,j,i)=>[corners[i][0]*rows[j][0],corners[i][1]*rows[j][1],rows[j][2]],
    (a,j)=>rows[j][3])
  f.atlas?.(3,0,0,.044)
  f.patch(corners.map(([u,v])=>[u*.043,v*.026,-.033]),boss)
  f.atlas?.(2)
  lettering(f,stamp(-.034),'P',0,0,.019,.027,.0038,ivory)
  for(const s of sides){
    stripe(f,stamp(-.034),[[s*.017,.012],[s*.032,.012],[s*.038,0],[s*.032,-.012],[s*.017,-.012]],.002,edge)
    if(close)screw(f,s*.055,0,-.0274,.0045)
  }
}

// The street wheel and the driver's wheel share the same curves and
// clearances. The close model carries a material index on each vertex.
export function coachWheel(f,variant,paint,close) {
  const opaline=variant===2,mail=variant===3
  const n=close?72:28,sections=close?12:7
  const onRim=(a,t,h=.0145)=>{
    const r=.207+h*sin(t)
    return [r*sin(a),r*cos(a),h*cos(t)]
  }
  f.atlas?.(opaline?13:mail?14:1)
  f.grid(n,sections,(a,j)=>onRim(a,TAU*j/sections),
    close?paint.rim:(a,j)=>tint(paint.rim,black,j===1||j===sections-1?.29:.035))
  f.atlas?.(2)
  f.grid(n,1,(a,j)=>onRim(a,-2.05+j*.28,.0153),mail?pewter:paint.edge)
  if(close&&!mail)f.grid(n,1,(a,j)=>onRim(a,2.42+j*.145,.0153),opaline?0x345470:pewter)
  const joins=mail?[1.51,2.73]:opaline?[.069,.146,1.539,2.557]:[.42,1.539,2.43]
  for(const s of sides)for(const join of joins){
    const wide=mail?.039:opaline?.014:.022
    const color=mail?steel:opaline&&join<.1?0x1e485a:paint.edge
    f.grid(close?10:6,close?3:1,(a,j)=>{
      const t=close?[-1,-.72,.72,1][j]:2*j-1
      return onRim(s*join+wide*t,a,close&&abs(t)===1?.0143:.0163)
    },color)
  }
  if(mail)post(f,paint,close)
  else if(opaline)opal(f,paint,close)
  else velour(f,paint,close)
  return f.surface()
}
