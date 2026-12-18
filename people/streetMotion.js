import * as THREE from 'three'
import { walking, travel, weight } from './motion.js'
import { mix, sin, cos, TAU } from './form.js'

// Both costume rigs use a single spine below the head. Resolve the world
// angles against the preceding joint so that the face stays level as the
// rib cage rotates in opposition to the pelvis.
const down=new THREE.Vector3(0,-1,0),ray=new THREE.Vector3()
const inverse=new THREE.Quaternion(),parent=new THREE.Quaternion(),arc=new THREE.Quaternion()
export function streetPose(actor,time) {
  const {bones,rig,seed,stride:g}=actor,w=1-g
  if(actor.style.role==='hero')return walking(actor)
  const pace=actor.pace,run=pace?.run||0
  const a=run>.002?travel(actor,run):walking(actor),b=weight(time+seed)
  const hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
  const bank=(pace?.bank||0)*g,turn=(pace?.turn||0)*.021,surge=(pace?.surge||0)*g
  const style=sin(seed*1.794),load=g*run
  const swing=g*cos(actor.walk*TAU+.124+.096*style)
  const incline=.017*style+.151*load+.697*surge
  hip.position.x=a[9]*g*(.83+.087*style)+b[0]*w+.065*bank
  hip.rotation.set(
    -.012+a[0]*g+b[2]*w+.37*incline,a[1]*g+b[3]*w-.027*swing,a[2]*g+b[4]*w-.33*bank)
  chest.rotation.set(.024+(a[3]-a[0])*g+(b[5]-b[2])*w+.78*incline,
    (a[4]-a[1])*g+(b[6]-b[3])*w+(.066+.037*style+.049*run)*swing+.667*turn,
    (a[5]-a[2])*g+(b[7]-b[4])*w-.51*bank)
  head.rotation.set(-.018+(a[6]-a[3])*g+w*(b[8]-b[5]+.466*head.rotation.x)-.796*incline,
    (a[7]-a[4])*g+w*(b[9]-b[6]+.75*head.rotation.y)+turn-.051*swing,
    (a[8]-a[5])*g+w*(b[10]-b[7]+.45*head.rotation.z)+.48*bank)
  const hem=bones[rig.skirt]
  const trail=sin(TAU*actor.walk-.533)*g
  hem.rotation.set(.024*g+.114*load+.416*surge,.039*trail-.684*turn,-.411*bank+.029*trail)
  parent.multiplyQuaternions(hip.quaternion,chest.quaternion)
  return a
}

// The elbows are solved as two segment directions, measured in the
// walker's frame. This avoids inheriting a twist from the source arms.
export function streetArm(s,actor,a,shoulder,elbow,hand) {
  const j=s>0?11:24,g=actor.stride
  if(g<.002)return
  const short=actor.style.woman
  ray.fromArray(a,j)
  // Keeping lateral travel restrained under a padded overcoat puts
  // the elbow nearer the seam, then lets the wrist swing back in.
  const style=.5+.5*sin(2.47*actor.seed)
  const run=actor.pace?.run||0
  const drive=-s*cos(TAU*actor.walk+.18)
  const caseGrip=(actor.style.item==='case'||actor.promenade?.parcel==='case')&&s<0
  const open=caseGrip?.178:short?.103:.117
  ray.x=s*(open+.191*(s*ray.x-.127))
  ray.z*=short?.66+.177*style:.658+.281*style
  if(run>0) {
    const angle=-.262+(.626+.124*style)*drive
    ray.y=mix(ray.y,-cos(angle),run)
    ray.z=mix(ray.z,sin(angle),run)
    ray.x=mix(ray.x,s*(.203-.058*drive),run)
  }
  const upper=Math.atan2(ray.z,-ray.y)
  ray.normalize()
  arc.setFromUnitVectors(down,ray)
  shoulder.quaternion.slerp(inverse.copy(parent).invert().multiply(arc),g)
  inverse.copy(arc).invert()
  ray.fromArray(a,j+3)
  ray.x=s*((caseGrip?.025:short?-.048:-.061)+.326*(s*ray.x-.043))
  ray.z=ray.z*(short?.72+.105*style:.77+.103*style)+.04+.048*(1-style)
  const pitch=Math.atan2(ray.z,-ray.y)
  const flex=mix(Math.max(.18,Math.min(.712,pitch-upper)),1.486+.132*drive+.079*style,run)
  ray.x=mix(ray.x,-s*(.15+.131*drive),run)
  const reach=Math.hypot(ray.y,ray.z)
  ray.z=reach*Math.sin(upper+flex)
  ray.y=-reach*Math.cos(upper+flex)
  arc.setFromUnitVectors(down,ray.normalize())
  elbow.quaternion.slerp(inverse.multiply(arc),g)
  hand.rotation.x=mix(hand.rotation.x,.086+.117*a[j+5],g)
  hand.rotation.z=mix(hand.rotation.z,-s*.106-.204*a[j+3],g)
}
