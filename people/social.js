import * as THREE from 'three'
import { abs, angle, atan2, clamp, cos, max, sin, smooth, sqrt, tint } from './form.js'
import { storyClock } from './conversation.js'
import { glance } from './acting.js'

// Conversations are shared by pairs rather than played as unrelated loops.
// The response starts in the eyes, runs through the shoulders, then settles
// as the other partner picks up the thread.
export function pair(a,b,story=0) {
  const offset=(a.seed*.271)%17
  const rate=.922+.101*sin(a.seed)
  for(const actor of [a,b]) {
    const peer=actor===a?b:a
    const x=peer.position.x-actor.position.x,z=peer.position.z-actor.position.z
    const yaw=actor.mesh.rotation.y
    const target=angle(yaw,atan2(x,z),1)-yaw
    const pitch=atan2(1.654*(actor.mesh.scale.y-peer.mesh.scale.y),Math.hypot(x,z))
    actor.conversation={offset,rate,story,turn:actor===a?0:1,
      target:clamp(target,-.61,.61),pitch:clamp(pitch,-.173,.173)}
  }
}

const windowed=(t,a,b,c,d)=>smooth((t-a)/(b-a))*smooth((d-t)/(d-c))
const pulse=(t,a,b)=>smooth(1-abs(t-a)/b)

export function reply(a,time) {
  const {style,seed,rig,bones,conversation:c}=a
  const head=bones[rig.head],chest=bones[rig.chest]
  const t=c?storyClock(c,(time*c.rate+c.offset)%18.8):(time+seed)%19.731
  const first=c?.turn===0
  const listen=c?first?windowed(t,4.32,4.91,8.84,9.16):windowed(t,.08,.51,3.97,4.42):0
  const main=c?first?windowed(t,.04,.37,4.08,4.48):windowed(t,4.52,4.91,8.94,9.44):0
  const after=c?first?windowed(t,11.47,11.87,13.24,13.61):windowed(t,13.937,14.31,16.31,16.63):0
  const pause=smooth((a.greeting-.12)/.39)*smooth((1.81-a.greeting)/.36)
  const speech=max(main,after)*(1-pause)
  const smile=c?windowed(t,8.74,9.69,10.37,11.62):.26
  const away=c?windowed(t,16.44,17.21,17.67,18.66):0
  const nod=c?pulse(t,first?8.06:3.682,.271)+.45*pulse(t,first?8.45:4.021,.216):0
  const sipTime=t-(c?(first?4.997:.613):4.637)
  const free=style.glass?1-(a.celebrating??0):0
  const sip=free*windowed(sipTime,0,1.094,1.872,3.066)
  const tilt=free*windowed(sipTime,1.068,1.44,1.626,1.931)
  const breath=sin(time*1.914+seed)
  const rhythm=.57*sin(time*4.159+seed)+.43*sin(time*6.319+.562*seed)
  const vowel=.42+.34*sin(time*17.78+seed)+.24*cos(time*27.21)
  a.sip=sip
  a.tilt=tilt
  a.speech=speech*(.694+.261*rhythm)
  if(c) {
    const turn=c.target+.536*(first?1:-1)*away
    chest.rotation.y+=.227*turn+.041*rhythm*speech
    chest.rotation.x+=.046*listen-.04*smile
    head.rotation.y=head.rotation.y*.34+.61*turn-.061*speech*breath
    head.rotation.z+=.051*(first?-1:1)*listen+.029*rhythm*speech
    head.rotation.x+=c.pitch-.074*smile+.124*nod+.06*speech*rhythm
  }
  head.rotation.x+=.058*windowed(sipTime,.15,.36,.51,.92)*(style.glass?1:0)-.119*tilt
  const blink=smooth(1-abs(((time+.286*seed+.23*breath)%4.67)-2.486)/.113)
  const lids=bones[rig.face.lids],brow=bones[rig.face.brow]
  lids.scale.y=1-.945*max(blink,.34*tilt,.176*smile)
  lids.position.y=.118-.0018*blink
  brow.position.y=.142+.0037*speech*max(0,rhythm)+.0014*smile
  brow.rotation.z=.017*breath+.041*speech*rhythm
  bones[rig.face.lip].position.y=.048-.0062*speech*vowel
  glance(a,(c?.target??0)*.156+.112*sin(time*2.39+seed)+.121*away,
    -.188*sip+.066*nod+.034*breath,.173+.739*smile+.148*speech+.574*pause)
}

// Rigid stem between forefinger and thumb. The elongated highlights describe
// the near and far edges of the goblet without a second transparency pass.
export function goblet(f,c,x,woman,side=1,gold=false) {
  const begin=f.positions.length,k=f.indices.length
  x=abs(x)
  const skin=(a,j)=>tint(c.shade,c.skin,.37+.47*max(0,cos(a-.627))**2)
  f.loft([[.761,.018,.033,.001,x],[.779,.024,.041,0,x],[.814,.027,.041,0,x],
    [.848,.026,.028,0,x],[.879,.025,.024,0,x]],skin,14)
  for(let i=0;i<4;i++){
    const z=.028-.0175*i,n=.0017*i
    f.sweep([[x,.79,z,.0101],[x-.004,.765+n,z,.0093],[x-.011,.747+n,z-.001,.0088],
      [x-.033,.741+n,z-.001,.0083],[x-.048,.748+n,z,.0076],
      [x-.05,.762+n,z+.001,.0063],[x-.047,.769+n,z+.001,.0043]],.009,
      (a,j)=>j>4&&woman&&sin(a)>.15?0x873138:skin(a),8)
  }
  f.sweep([[x-.011,.822,.02,.017],[x-.026,.799,.035,.014],[x-.042,.784,.029,.012],
    [x-.047,.772,.016,.011],[x-.044,.771,.008,.007]],.012,skin,9)
  if(side<0) {
    for(let i=begin;i<f.positions.length;i+=3)f.positions[i]*=-1
    for(let i=k;i<f.indices.length;i+=3) {
      const a=f.indices[i]
      f.indices[i]=f.indices[i+1]
      f.indices[i+1]=a
    }
  }
  if(gold)return
  const axis=x-.035
  const sparkle=a=>tint(0x423b61,0xd4dbf0,max(0,cos(a-.34))**5+.477*max(0,-cos(a+.31))**7)
  const cup=points=>points.map(([z,r])=>[axis,.765,z,r])
  f.sweep(cup([[-.074,.029],[-.072,.035],[-.069,.035],[-.068,.014],[-.065,.0055],
    [-.059,.0033],[.034,.0033],[.043,.0075]]),.004,sparkle,16)
  f.sweep(cup([[.043,.0075],[.046,.012],[.056,.026],[.07,.035],[.09,.0397],
    [.104,.039],[.122,.0373],[.126,.0375]]),.04,(a,j)=>{
      const wine=j<5?0x4d1029:0x282035
      return tint(wine,0xe89d70,.421*max(0,cos(a+.362))**43+.242*max(0,-cos(a-1.25))**18)
    },22,false)
  f.sweep(cup([[.1224,.0377],[.126,.0375],[.1257,.0358],[.1,.0371]]),.0375,
    (a,j)=>j<2?sparkle(a):0x24172c,22,false)
  f.sweep(cup([[.095,.0367],[.096,.0367]]),.037,0x471027,20)
}

const v=()=>new THREE.Vector3()
const axis=v(),hand=v(),tip=v(),wrist=v(),elbow=v(),base=v(),from=v(),to=v()
const orientation=new THREE.Quaternion(),turn=new THREE.Quaternion()
const part=new THREE.Quaternion(),inverse=new THREE.Quaternion()
const normalY=v().set(0,1,0),normalZ=v().set(0,0,1),normalX=v().set(1,0,0)
const down=v().set(0,-1,0)
export function toast(a,time) {
  const {rig,bones,style,sip,tilt}=a
  const side=style.side??1
  const {upper,lower,hand:h}=rig.arms[side]
  const u=style.woman?.194:.239
  const high=bones[upper],low=bones[lower],grip=bones[h],head=bones[rig.head]
  const breath=sin(time*1.37+a.seed),lift=.023*breath+.047*a.speech
  const angle=.01-.046*a.speech-.542*sip-.223*tilt
  // Roll the wrist under the glass before the bowl is lifted. The point
  // we align to the mouth is the near lip of the rim, not its centre.
  const yaw=.213*(1-sip)+sip*(head.rotation.y*side+.041)
  orientation.setFromAxisAngle(normalY,yaw)
    .multiply(part.setFromAxisAngle(normalX,angle-Math.PI*.5))
  turn.setFromAxisAngle(normalZ,-.417-.429*sip)
  tip.set(-.035,-.085,style.celebrant?.115:.126).applyQuaternion(turn)
  tip.y+=style.celebrant?.0635:.0375
  tip.applyQuaternion(orientation)
  orientation.multiply(turn)
  hand.set(0,.049,.115).applyQuaternion(head.quaternion).add(head.position)
  hand.x*=side
  hand.sub(tip)
  wrist.set(.156+.012*breath,.033+lift,.269+.015*a.speech).lerp(hand,sip)
  wrist.z+=.094*sin(sip*Math.PI)
  wrist.x*=side
  orientation.y*=side
  orientation.z*=side
  const reach=axis.subVectors(wrist,high.position).length()
  axis.multiplyScalar(1/reach)
  const upperLength=Math.hypot(u*.07,.27)
  const along=(upperLength**2-.294**2+reach**2)/(2*reach)
  const height=sqrt(max(0,upperLength**2-along**2))
  elbow.set(side*(.655+.121*sip),-1,-.144)
  elbow.addScaledVector(axis,-elbow.dot(axis)).normalize().multiplyScalar(height).addScaledVector(axis,along)
  base.set(side*u*.07,-.27,0).normalize()
  high.quaternion.setFromUnitVectors(base,from.copy(elbow).normalize())
  to.subVectors(wrist,high.position).sub(elbow).normalize()
  part.setFromUnitVectors(from,to).multiply(high.quaternion)
  // The small lateral offset between the upper and lower arm in bind
  // space is retained, while the wrist arrives exactly on its target.
  from.copy(down).applyQuaternion(part)
  part.premultiply(inverse.setFromUnitVectors(from,to))
  low.quaternion.multiplyQuaternions(inverse.copy(high.quaternion).invert(),part)
  grip.quaternion.multiplyQuaternions(inverse.copy(part).invert(),orientation)
}