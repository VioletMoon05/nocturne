import * as THREE from 'three'
import { cos, TAU, sin, smooth } from './form.js'
import { reach } from './reach.js'

const pulse=(t,lo,hi,rise,fall=rise)=>smooth(1+(t-lo)/rise)*smooth(1+(hi-t)/fall)
const vec=()=>new THREE.Vector3()

// A soft lead following the heavy receiver. The spiral is wound around
// the changing tangent of a hanging cord, and a second, smaller radius
// gives the rubber its own cylindrical silhouette in the light.
export function winding(house,lot,jack=null) {
  const sides=4,steps=116
  const geo=new THREE.BufferGeometry()
  const count=(steps+1)*sides
  const p=new THREE.BufferAttribute(new Float32Array(count*3),3)
  const n=new THREE.BufferAttribute(new Float32Array(count*3),3)
  const c=new THREE.BufferAttribute(new Float32Array(count*3),3)
  const faces=[]
  for(let i=0;i<=steps;i++)for(let j=0;j<sides;j++){
    const a=i*sides+j,b=i*sides+(j+1)%sides
    c.setXYZ(a,.009,.012,.025)
    if(i<steps)faces.push(a,b,a+sides,b,b+sides,a+sides)
  }
  geo.setIndex(faces)
  geo.setAttribute('position',p.setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute('normal',n.setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute('color',c)
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(-.199,1.136,.294),.87)
  const cable=new THREE.Mesh(geo,house.ink(0xffffff,{
    vertexColors:true,lit:.51,rim:.517,metal:.36,side:THREE.DoubleSide}))
  cable.name='Switchboard • cord'
  lot.detail.add(cable)
  house.release.push(()=>{geo.dispose();cable.removeFromParent()})
  const anchor=jack??new THREE.Vector3(-.184,1.008,.501)
  const end=vec(),slope=vec(),across=vec(),along=vec(),u=vec(),v=vec()
  return (phone,t)=>{
    end.set(0,-.148,-.013).applyQuaternion(phone.quaternion).add(phone.position)
    const dx=end.x-anchor.x,dy=end.y-anchor.y,dz=end.z-anchor.z
    const slack=jack ? .076+.818*Math.max(0,dy) : 1.389-.713*(dx*dx+dy*dy+dz*dz)
    const lean=jack ? -.993+.549*dy : -.127+.019*sin(t*2.93)
    for(let i=0;i<=steps;i++){
      const k=i/steps,h=k*(1-k)
      slope.set(dx+lean*(1-2*k),dy-slack*(1-2*k),dz-.184*(1-2*k)).normalize()
      across.set(1,0,0).addScaledVector(slope,-slope.x).normalize()
      along.crossVectors(slope,across)
      const wind=k*TAU*16,turn=.0104*smooth(23*h)
      const ax=cos(wind)*turn,ay=sin(wind)*turn
      u.copy(anchor).addScaledVector(across,ax).addScaledVector(along,ay)
      u.x+=dx*k+lean*h
      u.y+=dy*k-slack*h
      u.z+=dz*k-.184*h
      for(let m=0;m<sides;m++){
        v.copy(m<2?across:along).multiplyScalar(m===0||m===2?1:-1)
        const index=i*sides+(m===1?2:m===2?1:m)
        p.setXYZ(index,u.x+.0033*v.x,u.y+.0033*v.y,u.z+.0033*v.z)
        n.setXYZ(index,v.x,v.y,v.z)
      }
    }
    p.needsUpdate=n.needsUpdate=true
  }
}

const digits=[3,1,5,0,4]
const hook=new THREE.Vector3(-.187,1.421,.55)
const sounds=[[2.02,'receiver'],[3.52,'dial'],[4.81,'dial'],[6.10,'dial'],[7.39,'dial'],[8.68,'dial'],
              [19.26,'replace'],[22.36,'ring'],[24.38,'receiver'],[35.64,'replace']]

export function caller(cast,lot,worker) {
  const {station,receiver,body,wheel,index}=lot
  const origin=body.localToWorld(station.position.clone())
  const a=worker('gent',index===1?2:3,origin.x,origin.y,origin.z,
    lot.yaw+Math.PI*.5,206+index,{hat:index!==1})
  const {camera,sound}=cast.house
  a.calling=true
  const ear=vec(),knob=vec(),palm=vec(),grip=vec()
  const orientation=new THREE.Euler(),twist=new THREE.Quaternion()
  const cord=winding(cast.house,lot)
  let last=-1
  a.afterPose=(a,time)=>{
    const t=(time+[6.12,25.37,15.18,1.32][index%4])%38.89
    const gap=t-last
    const dist=camera.position.distanceToSquared(a.position)
    if(last>=0&&gap>0&&gap<.24&&dist<13**2) {
      for(const [at,cue] of sounds)if(last<at&&t>=at)
        sound?.play?.(cue,a.position.x,1.563,a.position.z)
    }
    last=t
    const palmUp=pulse(t,1.856,19.379,.8,.73)+pulse(t,24.25,35.81,.62,.8)
    const held=pulse(t,3.038,18.141,1.056,1.107)+pulse(t,25.304,34.548,.97,1.086)
    const look=pulse(t,3.504,9.637,.571,.843)
    const along=pulse(t,10.65,16.277,.68,.772)+pulse(t,25.853,33.85,.383,.644)
    const startle=pulse(t,22.88,24.22,.521,.577)
    const {bones,rig}=a
    const hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
    const talk=along*pulse((t+.315)%3.81,.832,2.467,.411,.476)
    a.speech=talk*(.523+.19*sin(14.87*t)+.173*cos(23.84*t))
    head.rotation.set(
      .031+.509*look+.072*sin(2.31*t)*talk-.072*startle,
      -.168+.194*look-.381*startle+.11*sin(.72*t),
      .059*held+.064*sin(1.04*t)-.119*startle)
    chest.rotation.x=.054+.106*look-.037*startle
    chest.rotation.y=-.143+.098*look+.06*sin(.48*t)
    if(a.greeting>0){
      const r=a.greeting
      const hello=smooth((1.81-r)/.48)*smooth(r/.53)
      head.rotation.y+=.649*hello*(a.attention-head.rotation.y-chest.rotation.y)
      head.rotation.x+=hello*(.012-.661*head.rotation.x)+.166*smooth(1-Math.abs(r-.857)/.48)
    }
    const dir=receiver.rotation
    dir.set(-.898*held,.5*Math.PI*(2-held),-.052*held,'XYZ')
    // Track the ear after the shoulder and the head have turned, then
    // rotate the mouthpiece toward the chin. Only the centre grip is held.
    ear.set(-.109,.109,-.009).applyQuaternion(head.quaternion).add(head.position)
      .applyQuaternion(chest.quaternion).add(chest.position)
      .applyQuaternion(hip.quaternion).add(hip.position)
    knob.set(0,.116,.062).applyQuaternion(receiver.quaternion)
    receiver.position.copy(hook).lerp(ear.sub(knob),held)
    const clear=4*held*(1-held)
    receiver.position.x-=.113*clear
    receiver.position.y+=.115*clear
    receiver.position.z-=.05*clear
    palm.set(0,-.015,-.022).applyQuaternion(receiver.quaternion).add(receiver.position)
    reach(a,-1,[-.224,1.005,.169],[-.654,-1,-.059],[-.92,.286,-.11],1,.627)
    const pitch=-1.906-.824*held,yaw=.416+1.684*held,roll=.081-.067*held
    // Solve backwards from the centre of the fingers through the turn
    // of the wrist. A fixed wrist offset breaks the hold by 8 cm.
    grip.set(.006,-.094,.009).applyEuler(orientation.set(pitch,yaw,roll,'YXZ'))
    palm.sub(grip)
    reach(a,-1,[palm.x,palm.y,palm.z],[-.574,-1,.271],[pitch,yaw,roll],palmUp,.944)
    if(palmUp>.01){
      // Pronation occurs along the radius. Let the cuff take most of
      // that rotation so that the wrist does not collapse at the watch.
      const arm=rig.arms[-1]
      const wrist=bones[arm.hand].quaternion
      const angle=.618*Math.atan2(wrist.y*Math.sign(wrist.w),Math.abs(wrist.w))*palmUp
      twist.set(0,sin(angle),0,cos(angle))
      bones[arm.lower].quaternion.multiply(twist)
      wrist.premultiply(twist.invert())
    }
    reach(a,1,[.231,1.005,.106+.019*sin(t*1.88)],[.517,-1,-.2],[-.74,-.346,.144],1,.569)
    const tick=(t-3.13)/1.29
    const digit=Math.floor(tick)
    const phase=tick-digit
    const active=digit>=0&&digit<digits.length
    const initial=active?.271+digits[digit]*.519:0
    const travel=4.144-initial
    const pull=active?smooth((phase-.204)/.388):0
    const recoil=active?smooth((phase-.61)/.33):0
    wheel.rotation.z=-(pull-recoil)*travel
    if(active) {
      const down=pulse(phase,.16,.632,.16,.273)
      const turn=initial+pull*travel
      // Keep the pad of the finger on the selected hole until the
      // stop. The dial returns under spring tension on its own.
      reach(a,1,[.124+.111*sin(turn),1.293+.111*cos(turn),.308+.014*down],
        [.702,-1,-.216],[-1.221,-.139,.026],down,.261)
    }
    if(dist<18*18)cord(receiver,t)
  }
}
