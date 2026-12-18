import * as THREE from 'three'
import { sin, cos, smooth } from './form.js'
import { reach } from './reach.js'

const sides=[-1,1]
const section=(t,a,b,d)=>smooth((t-a)/d)*smooth((b-t)/d)

// Shoe and brush are both in the stand frame. The flared chair sits
// fixed on the kerb. There is a short pause to buff each heel before
// the brush crosses the foot-rest to start on the other side.
export function polish(lot,worker) {
  const {x,z,yaw,index}=lot
  const c=cos(yaw),s=sin(yaw)
  const client=worker('gent',1,x-.712*c,.12,z+.712*s,yaw+Math.PI*.5,
    index+253,{hat:true,seat:.729})
  const chap=worker('supper',index%3===0?4:2,x+.715*c,.12,z-.715*s,yaw-Math.PI*.5,
    index+263,{hat:true,seat:.329})
  client.afterPose=(a,time)=>{
    const {rig,bones}=a,t=time+index*2.721
    const read=section(t%15.68,.21,8.929,1.45)
    bones[rig.head].rotation.set(.114+.327*read+.041*sin(t*1.418),
      -.817+.787*read+.127*cos(t*1.34),.048*sin(t*.968))
    bones[rig.chest].rotation.x=-.019+.066*read
    for(const side of sides){
      const leg=rig.legs[side]
      bones[leg.hip].rotation.set(-1.285,side*.038,0,'YXZ')
      bones[leg.knee].rotation.set(.806,0,0)
      bones[leg.foot].rotation.set(.479,0,0)
      reach(a,side,[side*.319,1.068,.187],[.77*side,-1,-.133],
        [-1.27,-.128*side,.175*side],1,.448)
    }
  }
  const undo=new THREE.Quaternion()
  chap.afterPose=(a,time)=>{
    const {rig,bones}=a,t=time+index*2.721
    const rhythm=t%8.38
    const swap=section(rhythm,3.448,8.257,.571)
    const cross=4*swap*(1-swap)
    const glance=section(rhythm,.124,1.62,.529)
    const rub=1-glance
    const stroke=sin(16.756*t+1.146*sin(t*.699))
    const press=.009*cos(t*15.232)
    // The low stool leaves space for the toes beneath the knees.
    const pitch=.426+.257*rub
    bones[rig.hip].rotation.set(pitch,0,0)
    undo.copy(bones[rig.hip].quaternion).invert()
    for(const side of sides) {
      const leg=rig.legs[side]
      const thigh=bones[leg.hip]
      thigh.rotation.set(-1.586,side*.34,0,'YXZ')
      thigh.quaternion.premultiply(undo)
      bones[leg.knee].rotation.set(2.219,0,0)
      bones[leg.foot].rotation.set(-.633,0,0)
    }
    const sway=rub*stroke*.051
    bones[rig.chest].rotation.set(.367+.038*rub,-.054-.428*swap,-.069+.106*swap+sway,'YXZ')
    bones[rig.head].rotation.set(-.138-.844*glance+.043*cos(t*4.1),
      .199-.341*swap+.08*sin(t*3.217),-.037*sway)
    a.speech=glance*(.537+.33*sin(t*18.515))
    const x=.009+rub*.032*cos(t*4.656)
    const z=.121-.242*swap+.077*rub*stroke
    const y=.298+press+.161*cross+.053*glance-.016*sin(t*4.656)
    lot.brush.position.set(x,y,z)
    lot.brush.rotation.set(sway*1.719,.217*sin(t*5.038),-.066+.052*rub*stroke)
    reach(a,1,[z+.054,y+.099,.715-x-.059],[.965,-.58,-.127],
      [-.96,-.672,-.113],1,.927)
    reach(a,-1,[-.124-.07*swap,.61+.073*glance,.506],
      [-1,-.67,-.3],[-1.132,.51,.091],1,.684)
  }
}
