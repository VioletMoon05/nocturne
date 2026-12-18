import { remark } from './clubCurves.js'
import { sample } from './motion.js'

const phrase=new Float32Array(22)

// The first speaker of a marked pair tells a longer story. Its natural
// shoulder and palm changes play through a single time span, while the
// partner's replies, nods, lip movements and gaze remain on their marks.
export function storyClock(c,t) {
  if(!c.story)return t
  const k=(18.8+t+c.offset*c.story*.191)%18.8
  c.telling=k/7.367
  return k<7.367?k*(4.44/7.367):4.44+(k-7.367)*(14.36/11.433)
}

export function tell(a) {
  const c=a.conversation
  if(!c?.story||c.turn||a.style.glass||c.telling>=1||!Number.isFinite(c.telling)||a.greeting>0)return
  const {bones:b,rig:r}=a
  const t=c.telling
  const strength=Math.min(1,4.58*t,6.284*(1-t))
  const m=sample(remark,t,phrase)
  const w=strength*strength*(3-2*strength)
  const spine=b[r.chest],head=b[r.head]
  spine.rotation.x+=m[3]*w*.823
  spine.rotation.y+=m[4]*w
  spine.rotation.z+=m[5]*w*.789
  head.rotation.x+=(m[0]-.731*m[3])*w*.75
  head.rotation.y+=(m[1]-m[4])*w
  head.rotation.z+=(m[2]-m[5])*w*.82
  for(const s of [-1,1]){
    const j=s*c.story>0?6:14
    const arm=r.arms[s]
    const u=b[arm.upper],f=b[arm.lower],p=b[arm.hand]
    const influence=w*(s*c.story>0?.741:.876)
    // Recover flexion in the local elbow plane. Preserve the sweep of
    // the forearm, without letting its palm swing through the coat front.
    const x=Math.atan2(-m[j+2],-m[j+1])-spine.rotation.x
    const z=s*(.06+.597*Math.abs(m[j]))-.644*spine.rotation.z
    const ante=Math.atan2(-m[j+5],-m[j+4])-spine.rotation.x
    const blend=(joint,x,y,z)=>{
      joint.rotation.x+=(x-joint.rotation.x)*influence
      joint.rotation.y+=(y-joint.rotation.y)*influence
      joint.rotation.z+=(z-joint.rotation.z)*influence
    }
    blend(u,x,.061*s,z)
    blend(f,Math.min(-.078,ante-x),.14*s+.19*c.story*m[j+3],.67*c.story*m[j+3]-.743*z)
    blend(p,m[j+7],s*(.227+.55*m[j+5]),-s*(.145+m[j+6]))
    if(arm.fingers!==undefined) {
      b[arm.fingers].rotation.z-=s*m[j+6]*influence
      b[arm.curl].rotation.z-=s*m[j+6]*.82*influence
    }
  }
}
