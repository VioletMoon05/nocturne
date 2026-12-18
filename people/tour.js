import * as THREE from 'three'
import { saxOffset } from '../render/atelier.js'
import { angle, clamp, cos, mix, sin, smooth } from './form.js'
import { composition } from './lens.js'

// Time (seconds), camera, focal point, field of view. Heights are measured
// from the moving floor, so the glass lift never slides out from under us.
const rail = [
  [0, -2.23,1.367,saxOffset-6.69, -2.375,1.412,saxOffset-9.02,41.2],
  [2.6,-2.16,1.398,saxOffset-6.725, -2.349,1.403,saxOffset-9.07,41.2],
  [4.6,-.66,1.508,saxOffset*.51-6.06, -1.46,1.285,saxOffset*.73-9.41,46],
  [6.3,1.506,1.632,-7.38, -.544,1.416,-5.8,52],
  [7.55,.86,1.77,-6.29, .01,1.43,-2.72,49],
  [9.6,.08,1.816,-3.115, .13,1.526,.46,48],
  [11,1.37,1.799,-.83, 4.72,1.35,1.79,49],
  [12.95,5.35,1.633,.597, 8.48,1.306,4.35,39],
  [14.6,7.7,1.49,.847, 8.53,1.235,4.44,31],
  [16.4,7.86,1.493,.94, 8.62,1.247,4.49,31.5],
  [18.1,5.33,1.57,1.037, 4.45,1.432,4.46,47],
  [19.8,1.163,1.747,2.37, -3.21,1.548,4.408,50],
  [21.8,-4.3,1.674,5.26, -11.92,2.267,5.51,46],
  [23,-5.69,1.64,5.383, -12.48,2.42,5.49,46],
  [24.8,-5.51,1.639,5.486, -12.45,2.389,5.472,46],
  [26.6,-2.4,1.613,6.517, -.406,1.366,9.645,48],
  [28.4,-.18,1.71,9.995, .08,1.48,13.21,48.5],
  [30.42,-.38,1.595,13.761, -.11,1.436,16.857,54],
  [31.2,-.41,1.582,13.856, -.273,1.514,17.06,54],
  [34.6,-.624,1.755,14.37, -1.533,.797,17.417,57],
  [37.95,-.67,1.567,14.42, -.092,1.453,17.36,55],
  [39.3,-.53,1.596,14.947, -.225,1.486,17.63,53],
  [41.07,.11,1.554,17.198, -3.16,1.182,18.355,50],
  [43.2,-.946,1.31,20.634, -4.37,1.036,18.683,45],
  [45.3,-.694,1.145,21.33, -4.68,.972,18.721,41],
  [46.41,.112,1.941,19.417, -6.93,1.129,18.24,49],
  [47.59,-6.183,2.513,18.889, -12.835,1.154,18.241,51],
  [49.96,-21.287,2.257,18.515, -28.952,1.253,18.222,52],
  [51.81,-33.817,1.797,19.357, -40.186,.981,18.021,48],
  [53.35,-37.59,1.818,20.46, -43.95,1.099,17.44,46],
  [54.82,-40.52,2.312,19.845, -45.63,1.274,15.324,45],
  [56.2,-45.69,2.186,17.353, -47.747,1.427,13.23,50],
  [57.83,-47.95,1.636,13.392, -48,1.421,8.212,46],
  [59.1,-48.21,1.453,12.176, -48,1.312,7.27,42.4],
  [61.51,-47.69,1.553,12.08, -48,1.312,7.27,42.4],
  [63.52,-49.126,1.594,10.864, -46.341,1.374,11.49,49],
  [65.14,-48.289,1.569,11.947, -48.037,1.345,16.18,53],
  [66.49,-48.33,1.541,14.81, -47.92,1.447,20.6,51],
  [67.85,-45.52,1.883,18.685, -48.03,1.354,23.648,50],
  [69.45,-41.424,1.791,21.726, -47.76,1.548,26.396,47],
  [70.421,-39.424,1.589,23.478, -46.391,1.714,27.258,47],
  [72.12,-36.418,1.782,23.017, -44.621,1.745,27.306,46],
  [75.14,-16.89,2.949,22.63, -23.744,1.671,27.307,49],
  [77.23,-.968,1.371,22.09, -7.48,1.62,27.285,50],
  [79.4,8.425,1.444,22.61, .915,1.614,27.321,49],
  [80.2,9.26,1.651,25.22, 1.85,1.673,27.3,51],
  [81.93,6.81,1.91,32.98, -.28,1.495,29.53,52],
  [84.12,-.88,1.673,33.387, -4.13,1.351,30.12,46],
  [86.03,-1.515,1.823,33.502, -4.67,1.411,30.12,48]
]
const steps = [
  [0,-1.29,-5.08,Math.PI],[4.9,-1.29,-5.08,Math.PI],
  [6.25,-.52,-4.55,.451],[9.6,.21,.073,.113],[12,.69,2.75,.981],
  [14.8,3.758,3.869,1.373],[17.5,3.758,3.869,1.373],
  [19.6,1.189,4.621,-1.236],[22.8,-2.471,5.388,-1.472],
  [24.68,-2.471,5.388,-1.472],[26.608,-.28,8.95,.214],
  [29.89,.37,14.671,.05],[30.7,.39,15.093,.003],[38.77,.39,15.093,.003],
  [40.5,.22,17.612,-.617],[41.829,-2.846,17.576,-2.038],[42.19,-3.019,16.982,-2.491],
  [42.86,-4.081,16.831,-1.489],[43.68,-5.579,16.871,-.652],[45.3,-5.579,16.881,0],
  [53.73,-43.08,16.681,-1.57],[55.36,-46.22,15.64,-2.214],
  [56.87,-48,13.56,-3.11],[57.77,-47.956,11.933,-3.158],
  [59.21,-46.183,11.381,-2.631],[62.83,-46.183,11.381,-2.631],
  [63.96,-47.921,11.434,-1.069],[64.94,-48,13.699,-.008],
  [66.78,-48.142,18.685,.021],[69.417,-48.048,25.428,.005],
  [69.85,-48,25.551,.004],[81.433,0,31.148,-1.54],
  [83.17,-1.82,31.34,-1.57],[85.76,-4.281,31.23,-2.944]
]

// Interpolating aim points can send the camera through its own point of
// interest on a reverse angle. Interpolate unwrapped directions independently.
let lastYaw=0
const turns=rail.map(([t,x,y,z,tx,ty,tz],i)=>{
  const dx=tx-x,dy=ty-y,dz=tz-z
  const yaw=Math.atan2(dx,dz)
  lastYaw=i?angle(lastYaw,yaw,1):yaw
  const when=({4.6:3.941,6.3:6.672,24.8:24.053,26.6:27.107,61.51:60.875,65.14:65.594})[t]??t
  return [when,lastYaw,Math.atan2(dy,Math.hypot(dx,dz)),Math.hypot(dx,dy,dz)]
})

function sample(rows,t,out) {
  let k=1
  while(k<rows.length-1 && rows[k][0]<t) k++
  const a = rows[k-1], b = rows[k]
  const prev = rows[Math.max(0,k-2)], next = rows[Math.min(rows.length-1,k+1)]
  const duration=b[0]-a[0], f=clamp((t-a[0])/duration)
  for(let i=1;i<a.length;i++) {
    const cap=Math.abs(b[i]-a[i])*2.42
    const m0 = (a[i]-prev[i])*(b[i]-a[i])<=0 ? 0 : clamp((b[i]-prev[i]) * duration/(b[0]-prev[0]),-cap,cap)
    const m1 = (b[i]-a[i])*(next[i]-b[i])<=0 ? 0 : clamp((next[i]-a[i]) * duration/(next[0]-a[0]),-cap,cap)
    out[i-1] = mix(a[i],b[i],smooth(f))+f*(1-f)*((1-f)*m0-f*m1)
  }
  return out
}

export const rideLength = 7.62
export const tourDuration=86.03
export function drivePosition(t) {
  const u=clamp((t-45.59)/7.6),r=.242
  const d=u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r*.5
  return -5.83-37.25*d/(1-r)
}
export function elevatorFloor(t,up) {
  const a=clamp(t/rideLength)
  const r=.163
  const q=a<r ? a*a/(2*r) : a>1-r ? 1-r-(1-a)**2/(2*r) : a-r/2
  return mix(.12,96,up?q/(1-r):1-q/(1-r))
}

export function createTour() {
  const out={eye:new THREE.Vector3(),aim:new THREE.Vector3(),fov:47}
  const shot={eye:new THREE.Vector3(),aim:new THREE.Vector3(),fov:47}
  const view=[],walk=[],direction=[]
  return function tourFrame(t,aspect,city,hero) {
    const y=elevatorFloor(t-31,false)
    city.setLift(y)
    sample(rail,t,view)
    sample(steps,t,walk)
    sample(turns,t,direction)
    const curb=t>38.62?.12*smooth((walk[1]-16.93)/.23)*(1-smooth((walk[1]-30.88)/.28)):0
    if(t>=45.3 && t<53.73) hero.position.set(drivePosition(t),0,18.248)
    else if(t>=69.85&&t<81.433)hero.position.set(-48,.67,27.3)
    else hero.position.set(walk[0],y-curb,walk[1])
    hero.mesh.rotation.y=walk[2]
    out.eye.set(view[0],y+view[1],view[2])
    const [yaw,pitch,d]=direction
    out.aim.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(d).add(out.eye)
    out.fov=view[6]+clamp((1.15-aspect)*16,0,10)
    if(t>56.9 && t<63.8) {
      const weight=smooth((t-56.9)/2.2)*smooth((63.8-t)/2.26)
      out.fov=mix(out.fov,Math.max(view[6],Math.atan(3.11/(4.91*aspect))*360/Math.PI),weight)
    }
    if (t<4.6 || (t>12.95 && t<18.1)) {
      const weight=t<4.6?1-smooth((t-2.6)/2):smooth((t-12.95)/1.65)*smooth((18.1-t)/1.7)
      composition(t<4.6?'sax':'bar',t,aspect,shot)
      out.eye.lerp(shot.eye,weight)
      out.aim.lerp(shot.aim,weight)
      out.fov=mix(out.fov,shot.fov,weight)
    }
    return out
  }
}
