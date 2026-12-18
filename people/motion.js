import { heels, topcoat, posture, valet } from './streetCurves.js'
import { duetA, duetB, wait, stroll, sprint } from './sequence.js'

const {floor}=Math
const idle=new Float32Array(14),answer=new Float32Array(8)
const slow=new Float32Array(37), fast=new Float32Array(37)
export function sample(track,phase,out) {
  const step=out.length,n=track.length/step
  const p=(phase-floor(phase))*n
  const b=floor(p)*step,c=(b+step)%track.length
  const a=(b+track.length-step)%track.length,d=(c+step)%track.length
  const t=p-floor(p)
  for(let i=0;i<step;i++) {
    const A=track[a+i],B=track[b+i],C=track[c+i],D=track[d+i]
    out[i]=(B+.5*t*(C-A+t*(2*A-5*B+4*C-D+t*(3*(B-C)+D-A))))/4096
  }
  return out
}

// The dialogue is a synchronised pair. Preserve inclination and response
// timing while setting the average eyeline to the height of the opposite face.
export function dialogue(reply,t) {
  const d=sample(reply?duetB:duetA,t/16.84,answer)
  for(let i=0;i<8;i++)d[i]=.35*Math.tanh(d[i]/.35)
  return d
}

export function rest(time) {
  return sample(wait,time/9.75,idle)
}

const street=new Float32Array(37),balance=new Float32Array(11),greeting=new Float32Array(6)
export function walking(actor,phase=actor.walk) {
  return sample(actor.style.woman?heels:topcoat,phase,street)
}

export function weight(time) {
  return sample(posture,time*(30/283),balance)
}

export function welcomeBow(t) {
  return sample(valet,t>=0&&t<82/30?t*(30/82):0,greeting)
}

// The curves advance by distance. Their periods match the player's left
// heel strike. In a transition the two clips share the same stance foot.
export function travel(actor,run,phase=actor.walk) {
  const gait=sample(stroll,phase,slow)
  // Preserve the turn of the tailored coat on the lead while carrying
  // the weight and shoulder rhythm of the street performance underneath.
  const woven=walking(actor,phase)
  for(let j=0;j<slow.length;j++)gait[j]+=(woven[j]-gait[j])*(j<11?.854:.738)
  if(run>0) {
    // The fast take begins on the opposite leg. Align the first
    // left-foot landing at source frame 86 with phase zero.
    const rapid=sample(sprint,phase+41/88,fast)
    for(let j=0;j<slow.length;j++)gait[j]+=(rapid[j]-gait[j])*run
  }
  return gait
}
