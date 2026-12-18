import { CENTRAL } from '../city/terminalPlan.js'
import { angle, clamp, damp, max, min, sin, smooth } from './form.js'

// The lower platform is a separate storey. Don't feed its occupants into
// the street reservation lanes or count the empty space overhead as a road.
export function commuters(cast,city,neighbours) {
  const group=city.group?.getObjectByName?.('Grand Central • South Ferry express')
  const train=group?.userData.southbound
  if(!train)return
  const half=Math.PI*.5
  const add=(style,x,z,yaw)=>{
    const a=cast.add({street:true,terminal:true,...style},x,CENTRAL.lower,z,yaw)
    a.active=false
    a.platform=true
    a.ground=city.floor
    neighbours.push(a)
    let look=0,lean=0,tilt=0
    // Follow the headlamp from a little before the express arrives,
    // then turn the head away from the slipstream as the cars go by.
    a.afterPose=(a,t,dt)=>{
      const p=a.position,delta=CENTRAL.z-train.value-p.z
      const trainSide=CENTRAL.x+6.751-p.x
      const pass=smooth((delta+12)/10)*smooth((53-delta)/14)
      const gaze=Math.atan2(trainSide,clamp(delta,-8,8))
      const facing=a.mesh.rotation.y
      const head=a.bones[a.rig.head],chest=a.bones[a.rig.chest]
      const turn=clamp(angle(facing,gaze,1)-facing,-.939,.939)
      const alert=(1-smooth(a.greeting/.422))*(1-.49*a.stride)
      const follow=turn*pass*alert
      look+=(follow-look)*damp(5.164,dt)
      lean+=((1-smooth(Math.abs(delta-2.1)/7.141))*alert-lean)*damp(4.7,dt)
      tilt+=(pass*alert-tilt)*damp(2.37,dt)
      chest.rotation.y+=.219*look
      chest.rotation.x-=.066*lean
      head.rotation.y+=.724*look-head.rotation.y*.814*tilt
      head.rotation.x+=.091*lean+.028*tilt*sin(6.91*t)
      head.rotation.z+=.043*lean
    }
    return a
  }
  const lady=add({role:'flapper',variant:3,blonde:true,size:.937,seed:301},-68.567,-194.191,1.831)
  const man=add({role:'walker',variant:0,hat:true,item:'case',overcoat:true,size:1.027,seed:302},-70.216,-201.642,Math.PI)
  const lane=man.position.x
  let turn=-1,wait=.28,blocked=0
  return (dt,eye,player,clear)=>{
    const on=eye.y<4&&eye.z<CENTRAL.z+3&&Math.abs(eye.x-CENTRAL.x)<16
    if(!lady.distress)lady.active=on
    if(!man.distress)man.active=on
    else return
    if(!on||!dt)return
    const p=man.position
    const end=turn<0?-209.65:-200.735
    const residual=Math.abs(end-p.z)
    wait=max(0,wait-dt)
    const halt=wait>.423||man.greeting>.221
    const gaze=turn<0?Math.PI:0
    const yaw=man.mesh.rotation.y
    const goal=halt?half+.206*turn:gaze
    const delta=angle(yaw,goal,1)-yaw
    man.mesh.rotation.y+=clamp(delta*damp(5.2,dt),-3.33*dt,3.33*dt)
    const speed=wait>0||halt?0:1.106*smooth(residual/.975+.293)*smooth((1.071-Math.abs(delta))/.886)
    const pace=min(residual/dt,man.speed+(speed-man.speed)*damp(speed>man.speed?4.07:8.51,dt))
    const z=p.z+turn*pace*dt
    // A visitor can approach closer than the normal buffer while he is
    // waiting. Let him step away without first having to clear that buffer.
    const away=Math.abs(player.z-z)>Math.abs(player.z-p.z)
    const free=(away||Math.abs(player.y-p.y)>1.394||(player.x-p.x)**2+(player.z-z)**2>.777**2)&&
      clear(lane,z,.314,man,p.y)
    if(free){p.z=z;man.speed=pace;blocked=0}
    else{man.speed=0;if(speed>0)blocked+=dt}
    if(!wait&&!halt&&(blocked>1.233||residual<.034)){
      turn=-turn
      wait=blocked>1.233?1.743:turn===1?3.823:6.312
      blocked=0
      man.speed=0
    }
  }
}
