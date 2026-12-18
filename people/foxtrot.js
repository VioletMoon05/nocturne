import { TAU, abs, clamp, cos, max, min, mix, sin, smooth } from './form.js'

// Foxtrot floor book. A heading is the gentleman's line of travel. The
// follower stands a little to his right, leaving the inside lane for knees.
// Distances are metres. Every figure ends on a known pair of shoe prints.
const PI=Math.PI
export const tempo=76/60
export const floorY=96.006
export const origin={x:46,z:-48,a:PI}
export const onward=(p,u,v,da=0)=>({
  x:p.x+cos(p.a)*u+sin(p.a)*v,z:p.z-sin(p.a)*u+cos(p.a)*v,a:p.a+da
})
const blend=(p,q,k)=>({x:mix(p.x,q.x,k),z:mix(p.z,q.z,k),a:mix(p.a,q.a,k)})
const ease=(t,a,b)=>smooth((t-a)/(b-a))
const arch=(t,a,b)=>sin(PI*clamp((t-a)/(b-a)))
const sideStep=[.35,.225,.246,.23,.161,.53,-.291,.24,.682,
  -.297,.207,.653,.204,.257,.599,.32,.202,PI-2.71]

// A series of forward, reverse and turning boxes. Mirroring the next six
// measures around the centre of the floor closes both the path and heading.
const bars=[]
let start=origin
for(let i=0;i<12;i++) {
  const dir=i%2===0?1:-1
  const k=(i%6)*3
  const reach=sideStep[k],side=sideStep[k+1],da=sideStep[k+2]
  const first=onward({...start,a:start.a+da*.27},0,reach,.126*da)
  const end=onward({...first,a:start.a+da*.79},-dir*side,0,.21*da)
  bars.push({start,first,end,dir})
  start=end
}
const footBase=(p,s,host)=>onward(p,(host?.019:-.019)+(host?.093:-.081)*s,
  host?-.197:.197,(host?0:PI)+s*.042)

function ground(p,s,host) {
  return {...footBase(p,s,host),loft:0,pitch:0,plant:1}
}

// A heel leads on the forward slow. On the back step the ball brushes
// the floor first, then the heel rolls down. Between steps the support
// shoe is stationary in the room, independent of the body's turning rate.
function slide(from,to,t,a,b,lateral=0) {
  if(t<=a)return from
  if(t>=b)return to
  const u=(t-a)/(b-a),k=smooth(u)
  const p=blend(from,to,k),pulse=sin(PI*u)
  const forward=(to.x-from.x)*sin(p.a)+(to.z-from.z)*cos(p.a)
  const tilt=clamp(forward/.316,-1,1)
  const travel=clamp(Math.hypot(to.x-from.x,to.z-from.z)/.347)
  const roll=pulse*(.128+.089*travel)*tilt*(1-2.22*u)
  p.pitch=mix(from.pitch??0,to.pitch??0,k)+roll+.073*pulse
  p.loft=pulse*(.009+.014*travel)+mix(from.loft??0,to.loft??0,k)
  p.x+=lateral*pulse*cos(p.a)
  p.z-=lateral*pulse*sin(p.a)
  p.plant=0
  return p
}

function basic(bar,t,host,intro) {
  const {start,first,end,dir}=bar
  const sign=host?1:-1
  const lift=dir*sign
  const a=ground(start,lift,host),b=ground(start,-lift,host)
  if(intro) {
    a.z+=host?.344:-.345
    a.x+=host?-.009:.004
    a.pitch=host?.307:.511
    a.loft=host?0:.019
    if(!host)a.plant=0
    b.z+=host?-.005:.002
  }
  const lead=ground(first,lift,host)
  const close=ground(end,lift,host)
  const second=ground(end,-lift,host)
  const feet={}
  feet[lift]=t<2.888?slide(a,lead,t,.069,1.751,.018*lift):
    slide(lead,close,t,2.888,3.933,.007*lift)
  feet[-lift]=slide(b,second,t,1.794,2.879,-.014*lift)
  // Continue through the close into the next slow rather than parking
  // both hips at the bar line. The room-space shoe marks stay unchanged.
  const over=ease(t,.012,2.393),side=ease(t,1.924,3.868)
  const path=blend(blend(start,first,over),end,side)
  path.a=mix(start.a,end.a,.28*over+.62*side+.10*ease(t,.32,3.98))
  const weight=dir*(-.029+.068*ease(t,.405,1.967)-.081*ease(t,2.12,2.994)+.071*ease(t,3.21,4))
  const height=.029*arch(t,1.54,3.913)**2-.016*arch(t,.045,1.68)**2
  const drive=.016*sin(t*PI*.5)
  const p=onward(path,weight+sign*.049,drive-sign*.158,host?0:PI)
  const torsion=dir*(.086*arch(t,0,1.97)**2-.061*arch(t,1.97,4)**2)
  return {p,feet,weight,height,spin:0,twist:0,spread:0,torsion}
}

// During the underarm the right foot then the left pivot on the ball.
// Keep that point fixed as the heel sweeps around it. The intervening
// steps pass on opposite sides of the planted shoe.
function onBall(mark,u,v,a,pitch=.323) {
  const point=onward(mark,u,v,a)
  const toe=onward(point,0,-.121)
  return {...toe,pitch,loft:0,plant:2}
}
function turnFeet(start,t,host) {
  const s=host?1:-1
  const a=ground(start,s,host),b=ground(start,-s,host)
  const foot=(u,v,angle)=>({...onward(start,u,v,angle),plant:1,pitch:0,loft:0})
  const finish=onward(start,.393,0)
  const near=ground(finish,s,host),far=ground(finish,-s,host)
  const lastA=ground(start,s,host),lastB=ground(start,-s,host)
  const feet={}
  if(!host) {
    for(const p of [near,far,lastA,lastB])p.a-=TAU
    const r0=onBall(start,.237,.274,1.37,.206)
    const r1=onBall(start,.237,.274,.035,.273)
    const l0=onBall(start,.376,.309,-.285,.241)
    const l1=onBall(start,.376,.309,-2.93,.283)
    if(t<1.29)feet[s]=slide(a,r0,t,.16,1.29,-.018)
    else if(t<2.476) {
      const k=ease(t,1.29,2.476)
      feet[s]=onBall(start,.237,.274,mix(1.37,.035,k),mix(.206,.273,k))
    } else {
      const f=slide(r1,near,t,2.476,4.66)
      const arc=arch(t,2.476,4.66)
      feet[s]={...f}
      feet[s].z-=cos(start.a)*.084*arc
      feet[s].x-=sin(start.a)*.084*arc
    }
    if(t<2.449) {
      const f=slide(b,l0,t,1.316,2.449)
      const arc=arch(t,1.316,2.449)
      feet[-s]={...f,z:f.z+cos(start.a)*.337*arc,x:f.x+sin(start.a)*.337*arc}
    } else if(t<3.864) {
      const k=ease(t,2.449,3.864)
      feet[-s]=onBall(start,.376,.309,mix(-.285,-2.93,k),mix(.241,.283,k))
    } else feet[-s]=slide(l1,far,t,4.728,5.49,-.012)
  } else {
    const first=foot(.325,-.192,.631)
    const other=foot(.167,-.239,.137)
    feet[s]=t<3.671?slide(a,first,t,.14,1.511,.008):slide(first,near,t,3.671,4.78,.017)
    feet[-s]=t<4.841?slide(b,other,t,1.64,3.521,-.023):slide(other,far,t,4.841,5.5,-.006)
  }
  if(t>=5.515)feet[-s]=slide(far,lastB,t,5.515,6.937,-.007*s)
  if(t>=7)feet[s]=slide(near,lastA,t,7,7.941,.013*s)
  return feet
}

function underarm(bar,t,host) {
  const {start,dir}=bar
  const sign=host?1:-1
  const out=ease(t,.012,1.53)-ease(t,3.21,5.34)
  const open=ease(t,.018,1.37)-ease(t,3.181,5.012)
  const go=ease(t,.021,4.767)
  const settle=ease(t,5.53,7.922)
  const delta=.393*(go-settle)
  const weight=-dir*.029*(1-ease(t,0,1.48)+ease(t,7,8))
    +.032*arch(t,.383,2.421)-.025*arch(t,2.537,4.031)+.046*arch(t,4,6.416)-.062*arch(t,5.81,7.46)
  const turn=ease(t,.167,4.124)
  const twist=host?.527*arch(t,.063,3.472)-.065*arch(t,3.421,5.9):-TAU*turn
  const u=delta+weight+.049*sign+(host?.052:.008)*out
  const v=sign*(-.158-(host?.051:.097)*out)
  const p=onward(start,u,v,(host?0:PI)+twist)
  const feet=turnFeet(start,t,host)
  const height=.029*arch(t,.492,4.129)+.017*arch(t,4.1,5.51)-.025*arch(t,5.61,7.556)
  return {p,feet,weight,height,spin:open,twist,spread:out}
}

export function phrase(beat,turnBeat,elapsedTurns) {
  const u=beat-turnBeat
  const turning=u>=0 && u<8
  const clock=(turning?turnBeat:beat)-8*elapsedTurns
  const bar=bars[Math.floor(clock/4)%12]
  const t=turning?u:clock%4
  const frame=host=>turning?underarm(bar,t,host):basic(bar,t,host,beat<4)
  const man=frame(true),woman=frame(false)
  const heading=turning?bar.start.a:man.p.a
  const arm=turning?ease(t,0,1.451)-ease(t,3.102,4.628):0
  const release=turning?ease(t,.038,.892)-ease(t,4.017,5.473):0
  const flare=turning?ease(t,.849,2.814)-ease(t,3.173,5.878):0
  return {man,woman,t,beat,turning,heading,arm,release,flare}
}
