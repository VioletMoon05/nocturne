import * as THREE from 'three'
import { clamp, cos, mix, sin, smooth } from './form.js'
import { localPoint } from './fleet.js'

export const phase=(t,a,b)=>smooth((t-a)/(b-a))

// Keys are in the frame of the chosen door. Positive x points away from
// the sill and positive z runs towards the bonnet. Heights are measured
// from the road under each character, not from the centre of the car.
//                  t    x       z     turn    hip   pitch  twist    roll
const brace=[
  [.311,            1.769, -.744, -.412,  .867, .27,   .08,    .01],
  [.54,             1.366, -.601,-1.028,  .831, .57,  -.06,    .065],
  [.728,            1.118, -.341,-1.193,  .768, .824, -.132,   .11],
  [.842,            1.123, -.363,-1.222,  .756, .831, -.105,   .079],
  [.952,            1.203, -.466,-1.143,  .741, .681,  .039,  -.083],
  [1.094,           1.388, -.615, -.985,  .76,  .499,  .139,  -.158],
  [1.246,           1.592, -.809, -.667,  .794, .298,  .238,  -.189],
  [1.419,           1.772,-1.012, -.147,  .81,  .164,  .353,  -.161],
  [1.557,           1.853,-1.163,  .279,  .816, .248,  .429,  -.08],
  [1.695,           1.781,-1.218,  .574,  .763, .426,  .327,   .024],
  [1.861,           1.488, -.966,  .133,  .81,  .392,  .214,   .078],
  [2.049,           1.288, -.554, -.573,  .859, .312, -.133,   .062],
  [2.218,           1.291, -.181, -.703,  .893, .139, -.064,   .023]
]

// The jacket turns to the doorway while the hips still face the wheel.
// The shoulder crosses the sill first. The pelvis never rises to standing
// height until after the catch and the pause on the pavement.
//    time      x     z    turn   hip   pitch   bank  chest yaw / pitch / bank   chin   look   tilt
const recoil=[
  [    0,  .329, -.075,     0,  .619,   .01,     0,     0,  .016,     0,  -.01,     0,     0],
  [ .253,  .329, -.077,  .012,  .614,  .026, -.006,  .046,  .052, -.024, -.056,   .21, -.032],
  [ .552,   .33, -.068,  .024,  .605,  .065, -.032,  .283,  .083, -.118, -.109,  .639, -.098],
  [ .722,  .331, -.065,  .046,  .608,  .146, -.049,  .471,   .14, -.206, -.104,   .68, -.094],
  [ .844,  .351, -.055,   .08,  .615,  .129, -.122,  .592,   .18, -.284, -.146,  .591, -.065],
  [  .94,  .403, -.052,  .117,  .629,  .129, -.176,  .802,  .404, -.394, -.195,   .47,   .01],
  [1.034,  .499, -.043,  .157,  .655,  .095, -.334, 1.064,   .68, -.325, -.283,  .291,  .043],
  [ 1.13,   .66, -.042,  .229,   .72,  .123,  -.54, 1.384,  .899,  -.19, -.367,  .165,  .059],
  [ 1.23,  .881,  -.07,  .454,  .796,  .349, -.771, 1.549, 1.007, -.138, -.416,  .103,  .048],
  [ 1.35, 1.195, -.127,  .825,  .847,  .676, -.744, 1.718, 1.013, -.076, -.499,  .067, -.024],
  [1.462, 1.471, -.205, 1.187,  .811,  .911, -.495, 1.827,  .998, -.084, -.516,  .051, -.079],
  [1.563, 1.694, -.295, 1.559,  .727, 1.043, -.305, 1.923, 1.034, -.055, -.463,  .038, -.092],
  [1.672, 1.903, -.426, 1.855,  .573, 1.099, -.176,  2.01, 1.208, -.052, -.458,  .014, -.031],
  [1.768, 2.058, -.525, 2.038,  .384, 1.164, -.085, 2.057, 1.447, -.109, -.543, -.039,  .029],
  [1.841, 2.146, -.581, 2.047,  .277, 1.256, -.014, 2.099, 1.582, -.163, -.648, -.053,  .093],
  [1.938, 2.219, -.632, 2.101,  .213, 1.424,  .055, 2.144, 1.691, -.068, -.691, -.196,  .153],
  [2.055, 2.254, -.652, 2.127,  .229, 1.384,  .072, 2.161, 1.625,  .038, -.638, -.327,  .146],
  [2.205, 2.241, -.644,  2.13,  .218, 1.401,  .069, 2.133, 1.648,  .054, -.548, -.238,  .085],
  [2.365, 2.192, -.612, 2.109,  .262, 1.204,  .026, 2.071,  1.36,  .032, -.442, -.139,  .031],
  [ 2.51, 2.183, -.604, 2.067,  .406,  .973, -.061, 2.102, 1.244, -.057, -.373, -.067, -.054],
  [2.703, 2.232, -.632, 2.004,  .518,  .549, -.088, 2.206, 1.106, -.147,  -.44,  .198, -.042],
  [ 2.91, 2.351, -.726, 2.074,  .594,  .493, -.048, 2.344,  .934, -.047, -.539,  .347,  .077],
  [3.155, 2.458, -.814, 2.204,  .746,  .396,  .038, 2.405,  .693,  .083, -.437,  .566,  .068],
  [3.392, 2.613, -.936, 2.229,   .86,  .157,  .071, 2.338,  .408,  .071, -.229,  .679,  .036],
  [3.566, 2.791,-1.076, 2.211,  .904,  .059,  .014, 2.269,  .265,  .027, -.129,  .732,  .006]
]

// Shape-preserving Hermite tangents carry momentum past an intermediate
// key but settle to zero at a planted reversal or the end of a step.
function velocity(a,b,c,i){
  if(!a||!c)return 0
  const u=(b[i]-a[i])/(b[0]-a[0]),v=(c[i]-b[i])/(c[0]-b[0])
  return u*v<=0?0:2*u*v/(u+v)
}
export function sample(keys,t,out){
  let j=1
  while(j<keys.length-1&&t>keys[j][0])j++
  const a=keys[j-1],b=keys[j],d=b[0]-a[0],u=clamp((t-a[0])/d)
  const k=u*u*(3-2*u)
  for(let i=1;i<a.length;i++){
    const m=velocity(keys[j-2],a,b,i),n=velocity(a,b,keys[j+1],i)
    out[i]=mix(a[i],b[i],k)+d*u*(1-u)*(m*(1-u)-n*u)
  }
  return out
}

const checkpoint=new THREE.Vector3()
const widths=[1,.76,.51,.28,.09,0]
const turns=.902, centreX=2.254, centreZ=-.652, bearing=2.127
export const clearTime=3.426

// Turn the whole landing, including the outstretched hands, in the space
// beside the car. Once down, all contacts share this fixed frame.
function place(r,room,tight){
  const narrow=1-room
  r.x=centreX-.372*narrow
  r.z=centreZ-.562*narrow-.512*tight
  r.turn=turns*narrow
  r.yaw=bearing+r.turn
  r.dx=sin(r.yaw)
  r.dz=cos(r.yaw)
}
const passage=[[0,0],[-.361,.64],[.361,.64],[0,.943]]
const test={}
export function landing(c,s,aperture,open,ahead=0) {
  const tight=(1-aperture)*1.628
  function clear(x,z) {
    localPoint(c.position,c.yaw,s*x,z+ahead,checkpoint)
    return open(checkpoint.x,checkpoint.z,.279,c)
  }
  if(!clear(1.398,-.411)||!clear(1.786,-.911))return -1
  for(const room of widths){
    if(!clear(1.763+.09*room,-1.371+.209*room-.812*tight))continue
    place(test,room,tight)
    let free=true
    for(const [side,reach] of passage) {
      if(!clear(test.x+side*test.dz+reach*test.dx,
        test.z-side*test.dx+reach*test.dz)){free=false;break}
    }
    if(free)return room
  }
  return -1
}

export function preparePull(q,city,room) {
  const {c,s}=q
  // At the passenger door the driver reaches for the swinging edge. The
  // lead grip takes the cuff first and draws him across the bench.
  const delay=s<0?.329:0
  const reach={c,s,delay,room,city,grip:0,draw:0,time:0,tight:(1-q.aperture)*1.628,
    origin:c.position.clone(),angle:c.yaw,actor:new Float64Array(8),driver:new Float64Array(13)}
  place(reach,room,reach.tight)
  q.pull=reach
  q.walk=q.wait+2.218+delay
  q.time=q.walk+.864
  q.stage='approach'
  q.move.coachTransfer=reach
}

// The two hands, kneecaps and feet can land on different sides of a
// kerb. Probe each contact patch once in the stopped vehicle's frame.
// A joint crossing the kerb mid-flight must never pop up a whole step.
function paving(r) {
  function at(x,z){
    localPoint(r.origin,r.angle,r.s*(r.x+x*r.dz+z*r.dx),r.z-x*r.dx+z*r.dz,checkpoint)
    return r.city.floor(checkpoint.x,0,checkpoint.z)
  }
  function patch(x,z,w,h){
    return Math.max(at(x,z),at(x-w,z-h),at(x+w,z-h),at(x-w,z+h),at(x+w,z+h))
  }
  const hip=patch(0,.063,.144,.141),chest=patch(0,.428,.164,.221)
  const near=patch(.185,.37,.089,.163),far=patch(-.117,.779,.084,.159)
  return {hip,chest,near,far,
    nearKnee:patch(.153,-.347,.112,.171),farKnee:patch(-.144,-.334,.1,.198),
    nearToe:patch(.187,-.889,.097,.14),farToe:patch(-.2,-.88,.094,.136),
    nearHand:patch(.365,.74,.061,.093),farHand:patch(-.386,.851,.064,.088),
    push:patch(-.15,-.408,.087,.106),
    end:at(.051,.496)}
}

// Map each contact in the same coordinate frame as the driver's IK.
// Crossings are processed once even during accelerated or low-rate playback.
const contacts=[
  [1.816, .341,.674,'palm',1,'nearHand'],
  [1.883,-.363,.784,'palm',.782,'farHand'],
  [1.938,0,.413,'stumble',1,'chest'],
  [1.967,.162,-.857,'soleSlide',.77,'nearToe'],
  [2.023,-.173,-.883,'soleSlide',.59,'farToe']
]
function catchStreet(r,t,cue) {
  r.beat??=0
  while(r.beat<contacts.length&&contacts[r.beat][0]<=t){
    const [,across,along,id,power,zone]=contacts[r.beat++]
    localPoint(r.origin,r.angle,r.s*(r.x+across*r.dz+along*r.dx),r.z-across*r.dx+along*r.dz,checkpoint)
    const {x,z}=checkpoint,y=(r.paving?.[zone]??r.origin.y)+.046
    if(id==='stumble')r.stumble=true
    else{
      const heading=r.angle+r.s*r.yaw
      if(r.city.splash?.(x,z,sin(heading),cos(heading),power))cue('patter',x,y,z,power)
    }
    cue(id,x,y,z,power)
  }
}

// The driver can still be pushing up when the car moves off. Keep the
// frame of the stopped vehicle, independent of any subsequent steering.
export function motorist(a,t,cue){
  const r=a.coachTransfer,{s,c}=r
  const d=sample(recoil,t,r.driver)
  r.time=t
  if(t<-.089)return
  if(r.fallen){
    // Carry the same shoulder slump out of the seated window model.
    // Let the head trail the chest as the jacket comes through the door.
    const rest=1-phase(t,.598,1.094)
    d[8]=mix(Math.max(d[8],.433),.52,rest)
    d[9]=mix(d[9],.378*s*r.fallSide,rest)
    const chin=mix(.363,.783,rest)
    d[10]=mix(chin,-.237,phase(t,.939,1.818))
    d[11]=mix(d[11]*.38,.184*s*r.fallSide,rest)
    d[12]=mix(d[12],.137*s*r.fallSide,rest)
  }
  if(t<1.2) {
    r.origin.copy(c.position)
    r.angle=c.yaw
    if(!a.active){a.active=true;a.mesh.visible=true}
    c.handoff=true
    c.occupied=false
  }
  const cross=s<0?.658*(1-phase(t,.659,.973)):0
  const turn=phase(t,1.309,1.825)
  const u=d[1]-centreX,v=d[2]-centreZ,h=sin(r.turn),w=cos(r.turn)
  d[1]=mix(d[1],r.x+u*w+v*h,turn)-cross
  const wedge=(.149*phase(t,1.121,1.342)+.193*phase(t,1.309,1.562))*(1-phase(t,1.565,1.858))
  const extra=(c.variant%2?.066:.086)*phase(t,1.117,1.343)*(1-phase(t,1.488,1.744))
  d[2]=mix(d[2]-.512*r.tight*phase(t,.926,1.573),r.z+v*w-u*h,turn)-r.tight*wedge-extra
  d[3]+=phase(t,1.473,1.899)*r.turn
  d[7]+=phase(t,1.196,1.76)*r.turn
  if(c.variant===3)d[4]+=.012*phase(t,.921,1.05)*(1-phase(t,1.138,1.249))
  localPoint(r.origin,r.angle,s*d[1],d[2],a.position)
  a.position.y=r.origin.y
  if(t>1.432) {
    const h=r.paving??=paving(r)
    const tilt=Math.max(0,h.chest-h.hip)*phase(t,1.538,1.897)*(1-phase(t,2.286,2.593))
    d[5]-=.779*tilt
    d[8]-=1.168*tilt
    if(!(c.variant%2))d[4]+=.024*phase(t,1.693,1.89)*(1-phase(t,2.39,2.62))
    const kneel=mix(h.hip,h.near,phase(t,2.325,2.792))
    const stand=mix(kneel,h.end,phase(t,3.018,clearTime))
    a.position.y=mix(r.origin.y,stand,phase(t,1.432,1.815))+.236*tilt
  }
  a.heading=a.mesh.rotation.y=r.angle+s*d[3]
  a.look=0
  a.speed=1.231*phase(t,3.053,clearTime)
  if(t>.898&&!r.tug){r.tug=true;cue('tug',a.position.x,a.position.y+1.08,a.position.z)}
  if(t>=1.816)catchStreet(r,t,cue)
}

export function choreograph(q,local,hero,cue,elapsed) {
  const {c,s,move:a,pull:r}=q
  const t=local-r.delay*phase(local,.658,1.017+r.delay)
  r.grip=phase(t,.439,s<0?.758:.699)*(1-phase(t,1.381,1.607))
  r.draw=phase(t,.649,.875)*(1-phase(t,1.516,1.73))
  q.stage=local<0?'approach':t<.463?'open':t<.902?'grasp':t<1.641?'pull':t<2.218?'stumble':'seat'
  // Once the player turns to sit, the previous driver gets back up at
  // his own pace, independent of the player's seat/door timing.
  if(!q.relinquished)motorist(a,t>2.218&&elapsed?Math.min(clearTime,r.time+elapsed):t,cue)
  if(t<.311||t>2.218)return false
  const walk=sample(brace,t,r.actor)
  const tight=r.tight
  walk[4]-=(c.variant===0?.125:.049)*phase(t,.429,.617)*(1-phase(t,.988,1.212))
  if(!(c.variant%2))walk[2]-=.489*(1-phase(t,.311,.704))
  const braceShift=phase(t,.911,1.482)*(1-phase(t,1.81,2.187))
  walk[1]-=(.181+.063*phase(t,1.421,1.803))*(1-r.room)*braceShift
  walk[2]-=.141*(1-r.room)*braceShift
  walk[2]-=.107*phase(t,.431,.723)*(1-phase(t,1.096,1.526))
  walk[2]-=mix(tight*(.235+.756*phase(t,1.246,1.658))*phase(t,.311,.591),1.294*(1-q.aperture),phase(t,1.872,2.218))
  const p=hero.position
  localPoint(c.position,c.yaw,s*walk[1],walk[2],p)
  p.y=r.city.floor(p.x,0,p.z)
  hero.mesh.rotation.y=c.yaw+s*walk[3]
  return true
}
