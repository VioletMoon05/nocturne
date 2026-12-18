import * as THREE from 'three'
import { Draft, TAU, sin, cos } from './draft.js'
import { wind } from './chime.js'

const gold=0xeab06c, bronze=0x966451, dark=0x281928
const moduleSize=.056
export const openingTime=11*3600+53*60

// All clocks share the same escapement, so pausing the game or leaving the
// hotel for a few minutes never lets the small dials drift out of time.
export function escapement(t) {
  const f=t-Math.floor(t)
  return Math.floor(t)+Math.min(1.12,1-Math.exp(-32*f)*cos(36*f))
}

// A slipping clutch lets the minute shaft change time without spinning
// the seconds hand through seven full revolutions during the winding shot.
// The retained offset belongs to this city instance and follows game time.
export function chronometer(show) {
  let shift=0,initial=0,goal=0,wound=0,edition=-1,armed=false
  const strike=4*60/76
  const clock={
    elapsed:0,tick:0,keyPhase:0,
    update(t){
      let elapsed=t+shift,tick=escapement(elapsed)
      if(show?.active) {
        const a=show.time
        if(!armed||edition!==show.edition) {
          initial=elapsed-a
          wound=clock.keyPhase
          goal=Math.round((initial+openingTime)/43200)*43200-openingTime
          edition=show.edition
          armed=true
        }
        // A ratchet retains every completed turn, even after the control
        // is released. The visible wheels must not jump when the show ends.
        clock.keyPhase=wound+wind(a)
        if(a<strike) {
          const phase=wind(a)/(3*TAU),tail=Math.max(0,(a-2.81)/(strike-2.81))
          const amount=phase*.984+tail*tail*(3.-2.*tail)*.016
          const end=60*Math.ceil((initial+strike)/60)
          elapsed=initial+a+(goal-initial-a)*amount
          const start=escapement(initial+a)
          tick=start+(end-start)*amount
        } else {
          elapsed=goal+a-strike
          tick=escapement(elapsed)
        }
        shift=elapsed-t
      } else armed=false
      clock.elapsed=elapsed
      clock.tick=tick
    }
  }
  return clock
}

export function wheel(d,x,y,z,r,depth,color,kind='metal',n=40) {
  d.rod([x,y,z-depth],[x,y,z],r,color,kind,n,r,true)
}

export function hoop(d,x,y,z,r,width,color,kind='metal',n=96) {
  const at=(a,radius)=>[x+cos(a)*radius,y+sin(a)*radius,z]
  for(let i=0;i<n;i++) {
    const a=TAU*i/n,b=TAU*(i+1)/n
    d.face([at(a,r-width),at(a,r),at(b,r),at(b,r-width)],color,kind)
  }
}

export function cog(ctx,wheels,teeth,x,y,driver=null) {
  const r=moduleSize*teeth*.5
  const d=new Draft(ctx.materials,'Royale • gear of '+teeth+' teeth')
  const warm=teeth%4===0
  const brass=warm?gold:0xce825a
  const spokes=teeth<22?5:6
  const tooth=TAU/teeth
  const shape=[]
  // Equal module throughout. Each tooth has a beveled head and a recessed root.
  for(let i=0;i<teeth;i++){
    for(const [u,v] of [[-.318,-.95],[-.154,.81],[.154,.81],[.318,-.95]]) {
      const a=(i+u)*tooth
      shape.push([a,r+moduleSize*v])
    }
  }
  const point=(a,R,z)=>[cos(a)*R,sin(a)*R,z]
  const ring=r-.149
  for(let i=0;i<shape.length;i++) {
    const [a,u]=shape[i], [b,v]=shape[(i+1)%shape.length]
    d.face([point(a,ring,.085),point(a,u,.085),point(b,v,.085),point(b,ring,.085)],brass,'metal')
    d.face([point(a,u,.085),point(a,u,-.065),point(b,v,-.065),point(b,v,.085)],bronze,'metal')
    d.face([point(b,ring,.085),point(b,ring,-.065),point(a,ring,-.065),point(a,ring,.085)],dark,'metal')
  }
  hoop(d,0,0,.087,r-.071,.041,0x58313b,'metal',teeth*2)
  hoop(d,0,0,.089,r-.081,.013,0xfcd998,'metal',teeth*2)
  for(let i=0;i<spokes;i++) {
    const a=i*TAU/spokes
    d.rod([0,0,0],point(a,r-.118,0),r*.106,bronze,'metal',6,r*.056)
    d.rod([0,0,.048],point(a,r-.122,.027),r*.065,brass,'metal',4,r*.038)
    wheel(d,(r-.12)*cos(a),(r-.12)*sin(a),.101,.021,.024,0x562e36,'metal',7)
  }
  wheel(d,0,0,.106,.144,.17,brass,'metal',20)
  wheel(d,0,0,.121,.104,.016,0x372334,'metal',16)
  wheel(d,0,0,.136,.063,.029,0xffcb75,'metal',8)
  const rotor=d.finish(wheels.group)
  rotor.position.set(x,y,-.159)
  let direction=-TAU/60,phase=0
  if(driver) {
    const a=Math.atan2(y-driver.y,x-driver.x)
    direction=-driver.direction*driver.teeth/teeth
    phase=a+Math.PI-(.5-(a-driver.phase)*driver.teeth/TAU)*tooth
  }
  const entry={rotor,teeth,direction,phase,x,y}
  wheels.train.push(entry)
  return entry
}

function pointer(ctx,group,n,length,weight,offset) {
  const d=new Draft(ctx.materials,['Hour','Minute','Seconds'][n])
  const pigment=n===2?0xc33226:0x080714
  const edge=n===2?0xffbc66:0xd8955c
  const z=.044
  const left=[[-.036,-.55,z],[-weight,.3,z],[-weight*.314,length*.66,z],
     [-weight*.898,length*.78,z],[0,length,z]]
  for(let k=1;k<left.length;k++) {
    const a=left[k-1],b=left[k]
    const A=[-a[0],a[1],z], B=[-b[0],b[1],z]
    d.face(k===4?[a,A,b]:[a,A,B,b],pigment,'metal')
    d.rod(a,b,.012,edge,'metal',4)
    d.rod(A,B,.012,edge,'metal',4)
  }
  d.rod([0,.171,.022],[0,length*.94,.022],weight*.361,pigment,'metal',6,.019)
  wheel(d,0,-.523,.044,n===2?.138:weight*.806,.06,pigment,'metal',16)
  if(n===2) hoop(d,0,-.523,.046,.112,.016,gold,'metal',16)
  else {
    d.rod([0,.32,.054],[0,length*.638,.054],.016,edge,'metal',4,.006)
    wheel(d,0,length*.78,.054,weight*.276,.009,gold,'metal',10)
  }
  const hand=d.finish(group)
  hand.position.z=offset
  return hand
}

function bob(ctx,group) {
  const d=new Draft(ctx.materials,'The two-second pendulum')
  for(let k=-1;k<=1;k++) d.rod([k*.089,0,0],[k*.089,-2.517,0],.031,k===0?bronze:gold,'metal',8)
  for(const y of [-.283,-1.445,-2.107]) d.block(0,y,0,.297,.105,.128,bronze,'metal',.018)
  wheel(d,0,-2.546,.112,.45,.226,bronze,'metal',36)
  wheel(d,0,-2.546,.152,.407,.071,gold,'metal',36)
  wheel(d,0,-2.546,.162,.346,.031,0x59313a,'metal',36)
  d.ball(0,-2.546,.171,.317,.317,.094,0xffbf64,'metal',18)
  d.rod([0,-2.921,0],[0,-3.093,0],.061,dark,'metal',8)
  d.ball(0,-3.127,0,.079,.073,.078,gold,'metal',8)
  const pendulum=d.finish(group)
  pendulum.position.set(0,-3.045,-.291)
  return pendulum
}

export function movement(ctx) {
  const group=new THREE.Group()
  group.name='Royale • going train, counterpoise and hands'
  group.rotation.y=Math.PI
  group.position.set(48,102.5,53.3)
  ctx.scene.add(group)
  const wheels={group,train:[]}
  const center=cog(ctx,wheels,36,0,0)
  for(const s of [-1,1]){
    const side=cog(ctx,wheels,24,1.68*s,0,center)
    cog(ctx,wheels,18,1.68*s,1.176,side)
    cog(ctx,wheels,18,1.68*s,-1.176,side)
  }
  cog(ctx,wheels,28,0,1.792,center)
  cog(ctx,wheels,22,0,-1.624,center)
  const pendulum=bob(ctx,group)
  const hour=pointer(ctx,group,0,2.989,.168,.216)
  const minute=pointer(ctx,group,1,4.167,.124,.317)
  const second=pointer(ctx,group,2,4.281,.044,.418)
  // Start seven minutes before midnight. The beat is shared with the positional
  // sound in the tower. The slight overshoot is the escapement catching.
  ctx.updates.push((dt,t)=>{
    const eye=ctx.camera.position
    group.visible=eye.y>38 && eye.z<55
    if(!group.visible)return
    const elapsed=ctx.clock.elapsed+openingTime
    const tick=ctx.clock.tick
    pendulum.rotation.z=.391*cos(t*Math.PI)
    hour.rotation.z=-TAU*elapsed/43200
    minute.rotation.z=-TAU*elapsed/3600
    second.rotation.z=-TAU*tick/60
    for(const k of wheels.train) k.rotor.rotation.z=k.phase+k.direction*(.67*ctx.clock.elapsed+.33*tick)
  })
}
