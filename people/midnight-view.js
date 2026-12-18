import { clamp, smooth } from './form.js'
import { onClock } from './winding.js'

// One continuous move from the winding key to the guests and the skyline.
// Positions are laid out at 30 fps for the recorded performance. Sampling
// is fractional so live motion follows the score at any rendering rate.
const beat=60/76
const sampleRate=30
const v=()=>({set(x,y,z){this.x=x;this.y=y;this.z=z;return this}})
const stops=[0,12,29,34,42,49,57,65,72,79,86,92,98,102,120,155,181,215,
  239,269,316,369,408,432,492,533,568,571,610,620,655,731,799,849,885,
  948,984,1040,1100,1148,1212,1280,1325]

export function midnightStill(f,time,aspect) {
  const b=time/beat,h=clamp((1.39-aspect)/.827)
  const {eye,aim}=f
  if(b<4.537) {
    const draw=smooth((b-1.341)/2.71),dial=smooth((b-2.84)/1.28)
    onClock(-.271-.041*b-.071*draw-.054*h,2.129-.338*draw,1.375+.923*draw+.371*h,eye)
    onClock(-.651+.342*draw+.144*dial-.033*h,1.215+.209*draw+.512*dial+.031*smooth((b-1.484)/2.41),.476-.122*draw,aim)
    f.fov=34.02+10.93*draw+h*(9.93+8.76*draw)+1.86*smooth((b-1.484)/2.41)
  } else if(b<8) {
    const u=smooth((b-4.53)/3.47)
    eye.set(87.154-1.317*u,104.878+1.764*u,-3.913-1.372*u)
    aim.set(-119,55+21.3*u,-62-26.4*u)
    f.fov=52.1+1.137*u+11*h
  } else if(b<20) {
    const u=smooth((b-8)/12),push=smooth((b-8.3)/4.71)
    eye.set(94.562+.522*u+.733*h,97.07+.483*u,-1.029-.163*u+.709*h)
    aim.set(-129,139+14.327*push+9.41*u,-73-8.911*u+22.47*h)
    f.fov=48.81+3.78*push+1.34*u+11.739*h
  } else if(b<25.15) {
    const u=clamp((b-20)/5.15),lean=smooth((b-20)/4.583)
    eye.set(93.11-.23*u+.36*h,97.435+.108*u,-.32-.531*u-.215*h)
    aim.set(90.77,97.403+.071*smooth(u)-.026*lean,-1.565)
    f.fov=29.37-2.74*smooth(u)+21.36*h-.48*h+(1-h)*(1.473-2.087*lean)
  } else if(b<36) {
    const u=smooth((b-27.36)/8.64)
    eye.set(94.82+1.26*u+.69*h,97.17+.806*u,-1.11-.819*u+.691*h)
    aim.set(-129,146+9.39*u,-76-24.917*u+24.378*h)
    f.fov=48+7.013*u+12.73*h
  } else if(b<44) {
    const u=smooth((b-35.4)/9.06)
    eye.set(94.483-1.083*u+.436*h,97.071+.231*u,-4.381-.089*u+.338*h)
    aim.set(-129,138+12.35*u,-81-22.3*h+4.291*u)
    f.fov=53.67-1.47*u+11.947*h
  } else {
    const u=smooth((b-44)/12),rise=smooth((b-44)/3.55)
    eye.set(94.61+.723*u+.761*h,97.168+.317*u,-1.064+.223*u+.642*h)
    aim.set(-129,149+17.311*rise-27.017*u,-76+4.491*u+23.59*h)
    f.fov=50.81+4.853*rise-10.44*u+11.5*h
  }
  return f
}

// The camera rises over the couple, dives into their profile at beat 24,
// then tracks the two rims as the gold willow opens above them. Fit the
// curve in angular space to move between a face and a distant spire.
function build(aspect) {
  const h=clamp((1.39-aspect)/.827)
  const f={eye:v(),aim:v(),fov:0}
  const setup=i=>{
    const {eye,aim,fov}=midnightStill(f,i/sampleRate,aspect)
    return [eye.x,eye.y,eye.z,aim.x,aim.y,aim.z,fov]
  }
  const moves={
    120:[87.411,98.151,.594,-129,100,-11-6*h,53+15*h],
    155:[89.678,99.263,.21,-129,73,-35-6*h,57+14*h],
    181:[91.843,99.112,-.336,-129,87,-54+3*h,58+13*h],
    215:[94.116+.387*h,97.883,-.937+.369*h,-129,124,-69+14.9*h,53+12*h],
    432:[94.652+.675*h,97.638,-1.22+.497*h,-129,144,-80+19.88*h,49.31+14.33*h],
    571:setup(569),
    610:setup(620),
    849:[95.417+.599*h,97.771,-3.322+.523*h,-129,146,-93-3.41*h,54.247+12.49*h],
    885:setup(912),
    1040:[94.176+.777*h,97.253,-3.317+.533*h,-129,146,-72+7.339*h,52.32+12.205*h]
  }
  return stops.map(i=>{
    const [x,y,z,u,v,w,fov]=moves[i]??setup(i)
    const pan=Math.atan2(u-x,w-z),tilt=Math.atan2(v-y,Math.hypot(u-x,w-z))
    return [i,x,y,z,pan,tilt,Math.log(Math.tan(Math.PI*fov/360))]
  })
}
function slope(x,y,z,j) {
  if(x[0]===y[0]||y[0]===z[0])return 0
  const first=(y[j]-x[j])/(y[0]-x[0]),last=(z[j]-y[j])/(z[0]-y[0])
  return first*last>0?2*first*last/(first+last):0
}
let rail=null,gate=null
const pose=Array(7)
export function midnightFrame(f,time,aspect) {
  if(!rail||aspect!==gate){rail=build(aspect);gate=aspect}
  const i=time*sampleRate
  let n=1
  while(n<rail.length-1&&i>rail[n][0])n++
  const a=rail[n-1],b=rail[n],p=rail[n-2]??a,q=rail[n+1]??b
  const len=b[0]-a[0],u=clamp((i-a[0])/len),s=smooth(u)
  for(let j=1;j<=6;j++) {
    pose[j]=a[j]+(b[j]-a[j])*s+len*u*(1-u)*((1-u)*slope(p,a,b,j)-u*slope(a,b,q,j))
  }
  const [,x,y,z,pan,tilt,optics]=pose
  f.eye.set(x,y,z)
  f.aim.set(x+Math.sin(pan),y+Math.tan(tilt),z+Math.cos(pan))
  // Protect the edges of the dial and the two silhouettes on tall phones.
  // The sky itself can use the full screen height between close-ups.
  const close=1-smooth((i-110)/102)+smooth((i-421)/98)*smooth((621-i)/51)
  const width=1+close*clamp(.548/Math.max(.1,aspect)-1,0,.421)
  f.fov=Math.atan(Math.exp(optics)*width)*360/Math.PI
  return f
}