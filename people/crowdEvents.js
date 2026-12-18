import * as THREE from 'three'
import { ankleFrame,reach,stand } from './brace.js'
import { abs,atan2,clamp,cos,damp,max,min,mix,sin,smooth } from './form.js'
import { capture,plant,dropItem,gather,onGround,tumble,floorContact,footProbe,preserveLanding } from './fall.js'
import { crowdPaths,stripes } from './crowdPaths.js'
import { pavementDrops } from './pavementDrops.js'
import { inTerminal } from '../city/terminalPlan.js'

const dist=(x,z,p)=>(x-p.x)**2+(z-p.z)**2
const sides=[-1,1]
const bearing=(x,z)=>atan2(sin(x-z),cos(x-z))

const wrist=new THREE.Vector3(),pole=new THREE.Vector3(),palm=new THREE.Quaternion()
const orientation=new THREE.Euler(),frame=new THREE.Quaternion()
const anchors=sides.map(()=>({p:new THREE.Vector3(),q:new THREE.Quaternion()}))

// Catch the step already in progress. Carry its two ankle frames through
// the dip even if the witness has just broken off a nod or a conversation.
function duck(a,side,amount,launch){
  const {bones,rig,distress:r}=a,hip=bones[rig.hip]
  for(let i=0;i<2;i++){
    const {p,q}=ankleFrame(a,sides[i],anchors[i])
    if(r.restFeet){
      const from=r.restFeet[i]
      const take=smooth(launch/(sides[i]===side?.127:.184))
      p.lerp(from.p,1-take)
      q.slerp(from.q,1-take)
      p.y+=.024*Math.sin(Math.PI*take)
    }
  }
  if(launch>.184)r.restFeet=null
  hip.position.y-=.146*amount
  hip.position.x-=.044*side*amount
  hip.position.z-=.049*amount
  hip.rotation.x+=.097*amount
  hip.rotation.z+=.065*side*amount
  for(let i=0;i<2;i++){
    const {p,q}=anchors[i]
    stand(a,sides[i],p,q,pole.set(sides[i]*(.108+.211*amount),0,1))
  }
}

// A sound interrupts the current action first. The gaze snaps round, one
// hand guards an ear or the cheek, the other searches for balance. A brief
// look back is independent of the stride and of the reaction next door.
function witness(a,time,dt){
  const r=a.distress,{bones,rig}=a,p=a.position
  const k=r.variation,age=r.age-r.onset
  const head=bones[rig.head],chest=bones[rig.chest]
  if(r.shelter){
    const t=r.age-r.shelter.at
    const pause=smooth(t/.561)
    const scan=smooth((t-2.38)/.66)*(.5+.5*cos(t*1.472))
    const look=r.shelter.incident?.668-.421*scan:.061
    head.rotation.x+=pause*look
    head.rotation.y+=pause*(.101*sin(1.41*t)+.533*scan*r.side)
    chest.rotation.x+=.175*pause*look
    if(r.shelter.incident){
      const cover=pause*(1-smooth((t-3.68)/1.37))
      wrist.set(-.091,.122,.274)
      pole.set(-.625,-1,.07)
      palm.setFromEuler(orientation.set(-2.377,.11,.143))
      reach(a,-1,wrist,pole,palm,cover)
    }
    return
  }
  if(r.entry){
    const hold=1-smooth((age+.027)/.214)
    if(hold>0){
      const left=rig.legs[1],right=rig.legs[-1]
      for(let i=0;i<bones.length;i++){
        if(r.coast){
          if(i===rig.hip||i===left.hip||i===left.knee||i===left.foot||
            i===right.hip||i===right.knee||i===right.foot)continue
        }
        bones[i].quaternion.slerp(r.entry[i],r.coast?hold*.658:hold)
      }
      if(!r.coast)bones[rig.hip].position.lerp(r.entryHip,hold)
    }else r.entry=r.entryHip=null
  }
  if(age<=0||r.age>r.run+r.watch){r.gaze=head.rotation.y;return}
  const look=bearing(atan2(r.alarmX-p.x,r.alarmZ-p.z),a.mesh.rotation.y)
  if(abs(look)<2.39)r.shoulder=look<0?-1:1
  const glance=r.shoulder*min(abs(look),1.092)
  const flinch=r.startle*smooth(age/(.136+.057*k))
  const launch=r.age-r.wait
  const take=flinch*(1-smooth((launch-.039)/(.313+.183*k)))
  const alarm=smooth(age/.13)*(1-smooth((launch-.117)/.58))
  const check=smooth((launch-.756-.185*k)/.257)*(1-smooth((launch-1.09-.278*k)/.41))
  // A last look at the disturbance before returning to a doorway.
  const settle=smooth((r.age-r.run+.21)/.55)*(1-smooth((r.age-r.run-.53)/(r.watch-.53)))
  const alert=max(alarm,.77*check,.89*settle)
  const target=mix(head.rotation.y,glance,.91*alert)
  const turn=6.415*dt
  r.gaze+=clamp((target-r.gaze)*damp(19,dt),-turn,turn)
  head.rotation.y=r.gaze
  const grip=a.style.item||a.promenade?.parcel||a.edition
  if(grip)palm.multiplyQuaternions(bones[rig.hip].quaternion,chest.quaternion)
  head.rotation.x+=.183*take-.131*check
  head.rotation.z-=r.guard*.137*take
  chest.rotation.y+=.23*glance*alert
  chest.rotation.z+=r.guard*.096*take
  chest.rotation.x+=(.214+.11*k)*take
  if(take>.001)duck(a,r.guard,take*(1-.46*a.stride),launch)
  if(grip){
    const high=bones[rig.arms[1].upper]
    palm.premultiply(frame.multiplyQuaternions(bones[rig.hip].quaternion,chest.quaternion).invert())
    high.quaternion.premultiply(frame.identity().slerp(palm,.74))
  }

  for(const side of sides){
    if(side>0&&grip)continue
    const high=side===r.guard
    const delay=high?.018:.068+.044*(1-k)
    const raise=smooth((age-delay)/(high?.233+.033*r.cover:.293))
    const lower=smooth((launch-(high?.216:.06))/(high?.44:.352))
    const guard=r.startle*raise*(1-lower)
    if(guard<=.001)continue
    const width=a.style.woman?.191:.234
    if(high){
      const cover=r.cover
      wrist.set(side*(.132+.067*cover),.211+.178*cover+.063*take,.238-.161*cover)
      pole.set(side*(.464+.472*cover),-.936,.085)
      palm.setFromEuler(orientation.set(-2.754,-side*.211,-side*(.441-.282*cover)))
    }else{
      wrist.set(side*(width+.195-.147*k),-.061+.183*k,.256+.084*take)
      pole.set(side*.641,-1,-.494)
      palm.setFromEuler(orientation.set(-1.362-.747*k,side*.452,side*.171))
    }
    reach(a,side,wrist,pole,palm,guard)
    const arm=rig.arms[side]
    if(arm.fingers!==undefined){
      bones[arm.fingers].rotation.z=mix(bones[arm.fingers].rotation.z,-side*.087,guard)
      bones[arm.curl].rotation.z=mix(bones[arm.curl].rotation.z,-side*.146,guard)
    }
  }
}

export function crowdEvents(house,city,traffic,fleet,neighbours,paths,walks,fixed,watch){
  const targets=[],officers=[],fallen=walks.casualties,active=new Set(),homes=new Map(),crossings=new Map()
  const platform=neighbours.filter(a=>a.platform)
  const path=crowdPaths(city,traffic,fleet,fixed,targets,active,watch)
  for(const a of neighbours){
    const {x,z}=a.position
    if(!a.exchange&&!a.platform&&max(abs(x-48*Math.round(x/48)),abs(z-48*Math.round(z/48)))<13)continue
    homes.set(a,{x,z,y:a.position.y,yaw:a.mesh.rotation.y})
  }
  for(const q of paths)crossings.set(q.actor,q)
  const sound=house?.sound,barriers=walks.barriers
  const shadow=floorContact(house,active)
  const drops=pavementDrops(house,active)
  let ear=0,incident=null,collision=null,alarm=null,underground=false,listener=null
  function collect(eye){
    targets.length=0
    if(eye.y>54)return
    function add(a){
      if(a?.active&&!a.down&&a.position.y<.56&&dist(eye.x,eye.z,a.position)<62**2)targets.push(a)
    }
    for(const a of homes.keys())add(a)
    for(const {actor} of paths)add(actor)
    for(const slot of walks.slots)if(slot.q)add(slot.actor)
    for(const r of active)if(r.driver)add(r.actor)
    for(const a of officers)if(!a.seatedPatrol)add(a)
  }
  function reserve(a){
    if(a.distress)return a.distress
    // A pacing traveller returns to the actual interrupted footfall,
    // keeping the same direction of travel when the crowd settles.
    const home=a.platform?{x:a.position.x,z:a.position.z,y:a.position.y,yaw:a.mesh.rotation.y}:homes.get(a)
    const r={actor:a,age:0,pose:a.afterPose,home,cross:crossings.get(a),route:a.promenade,
      style:a.style,ground:a.ground,
      side:cos(7.43*a.seed)>0?1:-1,variation:.5+.499*sin(6.144*a.seed),
      floor:city.floor,loft:0,speed:a.speed,think:0,heading:a.mesh.rotation.y}
    if(home)r.trail=[home.x,home.z]
    if(r.cross&&!r.cross.travel)r.trail=[r.cross.x,r.cross.z]
    // A pair normally conversing at a doorway can separate. Put both
    // onto the planted street gait until they reach their marks again.
    if(!a.style.walking||a.style.social){
      a.style={...a.style,street:true,walking:true,social:false}
      a.steps=a.pace=undefined
    }
    // Both decks have the same world x,z. Give each station casualty
    // a probe on their own storey for feet, drops, contact and weapons.
    // Do not allow a sample just past a stair rail to find the other deck.
    const p=a.position
    if((a.officer||a.platform)&&inTerminal(p.x,p.y,p.z)){
      r.station=true
      r.floor=(x,_,z)=>{
        const y=city.floor(x,p.y,z)
        return abs(y-p.y)<.819?y:p.y
      }
      r.path=crowdPaths(city,traffic,fleet,fixed,targets,active,watch,r)
      if(listener)r.path.step(listener,null,null)
    }
    a.ground=r.floor
    // Carry the reader's copy in the left hand when breaking the
    // two-handed pose. A fall can now release it like any street prop.
    if(a.edition)a.bones[a.rig.arms[1].hand].attach(a.edition)
    a.distress=r
    active.add(r)
    return r
  }
  function finish(r,retire=false){
    const a=r.actor
    if(!a.distress)return
    if(r.from){
      const hip=a.bones[a.rig.hip]
      hip.position.set(0,.941,0)
      a.bones.forEach((b,i)=>b.quaternion.copy(r.from[i]))
    }
    gather(r)
    a.afterPose=r.pose
    a.style=r.style
    a.ground=r.ground
    if(a.edition)a.mesh.add(a.edition)
    if(r.sphere)a.mesh.boundingSphere=r.sphere
    a.down=a.defeated=a.fleeing=false
    a.distress=null
    a.greeting=a.gesture=a.look=a.nod=0
    a.steps=a.pace=undefined
    if(a.warning){
      const w=a.warning
      w.linger=w.notice=w.brace=w.step=w.pause=w.loom=0
      if(w.trail)w.trail.length=0
    }
    active.delete(r)
    const slot=fallen.indexOf(r)
    if(slot!==-1)fallen.splice(slot,1)
    if(r.route)walks.resume(r.route,retire,r)
    if(r.driver){
      a.active=a.released=false
      a.speed=0
    }else if(r.home){
      const {x,y,z,yaw}=r.home
      a.speed=0
      if(retire){
        a.position.set(x,y,z)
        a.mesh.rotation.y=yaw
      }
    }else if(r.cross){
      const q=r.cross
      q.z=a.position.z<24?16.464:31.536
      q.dir=q.z<24?1:-1
      q.travel=false
      q.permit=0
      q.pause=5.681
      a.speed=0
      if(retire)a.active=false
    }
  }
  function react(r,x,z,immediate=false){
    const a=r.actor,d=Math.sqrt(dist(x,z,a.position))
    r.shelter=null
    r.age=0;r.think=0
    r.alarmX=x;r.alarmZ=z
    r.onset=immediate?0:.043+.087*r.variation+min(.153,.009*d)
    r.wait=immediate?0:r.onset+.126+.118*r.variation+min(.127,.011*d)
    r.startle=immediate?0:1-.372*smooth((d-3.22)/10.2)
    r.coast=immediate?0:min(2.43,abs(a.speed))
    r.restFeet=!immediate&&!r.coast?sides.map(side=>ankleFrame(a,side)):null
    if(!immediate){
      r.entry=capture(a)
      r.entryHip=a.bones[a.rig.hip].position.clone()
    }else r.entry=r.entryHip=null
    r.run=immediate?2.53:1.23+1.287*r.variation
    r.watch=.89+.73*r.variation
    r.voice=null
    r.pace=(a.style.role==='gown'?2.861:3.342)+.734*r.variation
    r.heading=a.mesh.rotation.y
    r.mode='start'
    r.hold=.31+.78*r.variation
    r.gaze=a.bones[a.rig.head].rotation.y
    const from=bearing(atan2(x-a.position.x,z-a.position.z),r.heading)
    r.shoulder=(abs(r.gaze)>.18?r.gaze:from)<0?-1:1
    r.guard=(a.style.item||r.route?.parcel||a.edition)?-1:abs(from)>.39?r.shoulder:r.side
    r.cover=smooth(.5+.51*cos(2.786*a.seed))
    a.afterPose=witness
    a.greeting=a.gesture=a.speech=a.look=a.nod=0
    a.fleeing=true
    if(r.route){
      r.route.fleeing=true
      r.route.wait=0
    }
  }
  function panic(x,z,radius=14,kind='distress',below=underground&&z< -178&&abs(x+72)<11){
    let witnesses=0,reply=null,closest=Infinity
    const theft=kind==='theft',voices=[]
    if(kind==='distress'&&!below)alarm={x,z,radius:min(radius,8.7),remaining:4.8,scan:.23}
    for(const a of targets){
      if(!a.active||a.down||a.officer||!!a.platform!==below||dist(x,z,a.position)>radius*radius)continue
      if(kind==='distress'&&!below)a.lastAlarm=alarm
      const r=reserve(a)
      if(a.fleeing&&r.mode!=='calm'){
        // Each fresh shot extends the escape. A fixed cap measured from
        // the first shot sent early witnesses back into sustained fire.
        r.run=max(r.run,r.age+(kind==='distress'?1.83+.52*r.variation:1.066))
        if(dist(x,z,a.position)<41){
          r.alarmX=x;r.alarmZ=z
          // A second nearby alarm rolls through the shoulders without
          // restarting the run or pinning a moving foot to the kerb.
          if(r.age-r.onset>.727){
            r.onset=r.age+.047
            r.wait=r.age
            r.startle=.431
          }
        }
      }else{
        react(r,x,z)
        const d=dist(x,z,a.position)
        // A bystander at the other end of the block notices the commotion
        // later. Theft attracts wary onlookers as well as startled runners.
        const far=smooth(Math.sqrt(d)/radius)
        const delay=(theft?.36:.16)*far*(.5+r.cover)
        r.onset+=delay
        r.wait+=delay
        r.run+=delay
        if(theft){
          const curiosity=smooth((far-.08)/.73)*(.44+.56*r.cover)
          r.startle*=.83-.48*curiosity
          r.wait+=.23+.53*curiosity
          r.run=max(r.wait+.28,r.run+.62-.96*curiosity)
          r.pace*=.79-.39*curiosity
        }else if(kind==='distress'){
          r.run+=.87+.52*r.cover
        }
        if(!ear)voices.push(r)
        if(d<closest){closest=d;reply=a}
      }
      witnesses++
    }
    if(reply&&!ear){
      ear=2.36
      const first=reply.distress
      first.voice=theft?'gasp':'alarm'
      first.callAt=first.onset+(theft?.49:.064)
      // Use a second actual voice position, never a duplicate at the impact.
      const other=voices.find(r=>r!==first&&dist(reply.position.x,reply.position.z,r.actor.position)>5.76)
      if(other){
        other.voice=theft?'alarm':'gasp'
        other.callAt=first.callAt+.64+.31*other.cover
      }
    }
    return witnesses
  }
  function arrivals(dt){
    if(!alarm)return
    alarm.remaining-=dt
    if(alarm.remaining<=0){alarm=null;return}
    alarm.scan-=dt
    if(alarm.scan>0)return
    alarm.scan=.21
    // A walker rounding the corner can see the danger after the original
    // volley. Never propagate an alarm through the wall behind a shop.
    const {x,z,radius}=alarm
    for(const a of targets){
      if(!a.active||a.distress||a.officer||!a.promenade||a.lastAlarm===alarm)continue
      const p=a.position,u=x-p.x,v=z-p.z,d=u*u+v*v
      if(d>radius*radius||u*sin(a.mesh.rotation.y)+v*cos(a.mesh.rotation.y)<-.15)continue
      let visible=true
      const n=Math.ceil(Math.sqrt(d)/.47)
      for(let i=1;i<n;i++)if(!city.cameraClear(p.x+u*i/n,1.46,p.z+v*i/n,.057)){
        visible=false;break
      }
      if(!visible)continue
      a.lastAlarm=alarm
      const r=reserve(a)
      react(r,x,z)
      r.startle*=.724
      r.run+=.65
    }
  }
  function releaseDriver(a,vx=0,vz=0,c=null){
    if(!a?.active||a.distress)return false
    const r=reserve(a)
    a.released=r.driver=true
    a.steps=a.pace=undefined
    r.speed=min(2.5,Math.hypot(vx,vz))
    const u=c?.position.x??a.position.x-vx,w=c?.position.z??a.position.z-vz
    react(r,u,w,true)
    // Hand the target across with the pose. A shot on the exact frame
    // a driver clears the doorway must reach the pedestrian solver.
    if(!targets.includes(a))targets.push(a)
    return true
  }
  function forgetDriver(a){
    if(a?.distress?.driver)finish(a.distress,true)
  }
  function fallenBounds(a,r){
    if(!a.mesh.boundingSphere||r.sphere)return
    r.sphere=a.mesh.boundingSphere
    a.mesh.boundingSphere=r.sphere.clone()
    a.mesh.boundingSphere.center.y=.676
    a.mesh.boundingSphere.radius=1.571
  }
  // A driver already on the pavement after a pull has completed the
  // impact animation. Take over those exact joints, with no second fall,
  // alarm, damage, or change to the location of either shoe.
  function placeFallenDriver(a,car){
    if(!a?.active||a.distress)return false
    const r=reserve(a)
    r.externalLanding=r.landed=r.driver=true
    r.vehicle=car
    r.mode='fall';r.duration=1;r.age=1.71
    r.yaw=a.mesh.rotation.y
    a.down=a.defeated=a.released=true
    a.fleeing=false
    a.speed=a.greeting=a.gesture=a.speech=a.nod=a.look=0
    fallenBounds(a,r)
    preserveLanding(a,r)
    r.from=r.still.pose
    a.afterPose=onGround
    fallen.push(r)
    const slot=targets.indexOf(a)
    if(slot!==-1)targets.splice(slot,1)
    return true
  }
  // Dispatch owns the patrol's lifetime. Recovering a pooled officer must
  // restore its rig without also moving or spawning it on the pavement.
  function recoverOfficer(a){
    if(a?.officer&&a.distress)finish(a.distress)
  }

  function fall(a,dx,dz,power,kind,c,edge,endOn){
    if(!a?.active||a.down||a.seatedPatrol)return false
    const r=reserve(a),n=Math.hypot(dx,dz)
    if(n<.001){dx=sin(a.mesh.rotation.y);dz=cos(a.mesh.rotation.y)}
    else{dx/=n;dz/=n}
    r.mode='fall';r.age=0;r.loft=0
    r.entry=r.entryHip=r.restFeet=null
    r.from=capture(a)
    r.origin=a.bones[a.rig.hip].position.clone()
    r.vehicle=c;r.edge=edge;r.endOn=endOn
    r.power=clamp(power)
    r.alarmX=a.position.x-dx;r.alarmZ=a.position.z-dz
    r.landed=false
    fallenBounds(a,r)
    a.down=true
    if(a.officer)a.patrolStatus=null
    r.voice=null
    r.stain=null
    const slot=targets.indexOf(a)
    if(slot!==-1)targets.splice(slot,1)
    a.defeated=power>=.75
    r.duration=(a.defeated?.916:.689)+.126*r.variation-.092*r.power
    r.side=a.style.item==='case'?1:edge||r.side
    a.fleeing=false
    a.gesture=a.greeting=a.speech=a.nod=a.look=a.speed=0
    if(r.route)r.route.fleeing=false
    const solver=r.path??path
    solver.landing(r,dx,dz,c)
    plant(a,r,solver.available)
    if(a.defeated&&(kind==='shot'||kind==='car'))drops.seed(r,dx,dz)
    a.afterPose=onGround
    if(a.defeated){fallen.push(r);dropItem(r,solver.available)}
    panic(a.position.x,a.position.z,kind==='car'?mix(2.83,11.71,smooth((power-.19)/.53)):16.13,
      kind==='car'?'collision':'distress',a.position.y< -1.1)
    return true
  }
  function hit(a,dx,dz,power=1,kind='hit'){
    return targets.includes(a)&&fall(a,dx,dz,power,kind,null,0,false)
  }

  // An actor can only receive one contact while falling. Measure the
  // velocity of the nearest point on the turning chassis, not just speed
  // at its centre. A slow parallel pass along the kerb has no effect.
  function strike(c,vx,vz,dt){
    const omega=c.spin??c.coast?.spin??0
    const speed=Math.hypot(vx,vz)
    if(speed+abs(omega)*2.5<.547||!targets.length)return null
    const {x,z}=c.position,w=sin(c.yaw),b=cos(c.yaw)
    const width=c.bus?1.216:.972,length=c.bus?3.67:2.448
    const span=length+width+.276+min(1.05,dt*speed)
    let count=0,px=0,pz=0,power=0
    for(let i=targets.length-1;i>=0;i--){
      const a=targets[i]
      if(!a.active||a.down)continue
      const u=a.position.x-x,v=a.position.z-z
      if(abs(u)>span||abs(v)>span||abs(a.position.y-c.position.y)>.488)continue
      const across=u*b-v*w,along=u*w+v*b
      const h=across-clamp(across,-width,width),l=along-clamp(along,-length,length)
      if(h*h+l*l>.228**2)continue
      const sx=vx+omega*v,sz=vz-omega*u
      const tv=sx*b-sz*w,sv=sx*w+sz*b
      const endOn=abs(along)-length>abs(across)-width
      const closing=endOn?Math.sign(along)*sv:Math.sign(across)*tv
      if(closing<.443)continue
      const side=Math.sign(across)||1
      const level=clamp(.173+.086*closing+.018*speed)
      const push=endOn?.086:.98*closing
      if(fall(a,sx+b*side*push,sz-w*side*push,level,'car',c,side,endOn)){
        count++;px+=x+u;pz+=z+v
        power=max(power,level)
      }
    }
    return count?{count,x:px/count,z:pz/count,power}:null
  }

  // The old standing mark may now be underneath the incident. Redirect
  // a traveller to the nearest usable stretch of kerb. A companion keeps
  // a respectful distance instead of pacing in circles over their friend.
  function blockedHome(r,dt){
    const a=r.actor,p=a.position,q=r.cross
    const solver=r.path??path
    const x=q?q.x:r.home.x,z=q?(p.z<24?16.464:31.536):r.home.z
    const d=dist(x,z,p)
    if(d>(q?3.1:1.517+.44*r.variation)**2)return false
    if(r.shelter)r.shelter.check-=dt
    if(!r.shelter||r.shelter.check<=0){
      const incident=occupied(x,z,.484,a)
      if(!incident&&solver.possible(a,p,x,z)){
        if(r.shelter){r.shelter=null;r.think=0}
        return false
      }
      if(q){
        let nearest=Infinity,mark
        for(const offset of stripes){
          const u=q.homeX+offset
          if(Math.abs(u-x)<.22||occupied(u,z,.477,a)||city.floor(u,.12,z)<.087||
            !path.possible(a,p,u,z))continue
          const distance=dist(u,z,p)
          if(distance<nearest){nearest=distance;mark=u}
        }
        if(mark!=null){
          q.x=mark;r.trail=[mark,z];r.think=0
          r.shelter=null
          return false
        }
      }
      if(p.y<.08&&!r.station)return false
      if(!r.shelter)r.shelter={at:r.age,incident}
      r.shelter.check=.349
    }
    a.speed=r.speed=0
    const delta=bearing(atan2(x-p.x,z-p.z),a.mesh.rotation.y)
    a.mesh.rotation.y+=clamp(delta*damp(5,dt),-2.93*dt,2.93*dt)
    return true
  }
  function regroup(r,dt){
    const a=r.actor,p=a.position
    const solver=r.path??path
    if((r.cross||r.home)&&blockedHome(r,dt))return
    if(!r.trail&&r.cross){
      const x=r.cross.x,z=p.z<24?16.464:31.536
      if(p.y<.08){
        r.tx=x;r.tz=z
        path.move(r,dt,true)
        return
      }
      r.trail=[x,z]
    }
    if(!r.trail){finish(r);return}
    while(r.trail.length){
      r.tx=r.trail.at(-2);r.tz=r.trail.at(-1)
      // A companion may already have reclaimed their original spot on
      // our outbound path. Skip that footprint and circle it on the way
      // back instead of standing at the far shoulder indefinitely.
      if(dist(r.tx,r.tz,p)>.103**2&&(r.trail.length===2||
        solver.possible(a,p,r.tx,r.tz)))break
      r.trail.length-=2
      r.think=0
    }
    if(!r.trail.length){
      if(r.home)a.position.set(r.home.x,r.home.y,r.home.z)
      finish(r);return
    }
    solver.move(r,dt,true)
  }
  function escape(r,dt){
    const a=r.actor
    const solver=r.path??path
    if(r.mode==='return'){regroup(r,dt);return}
    if(r.age<r.wait){
      const v=r.coast*(1-smooth((r.age-r.onset)/(r.wait-r.onset)))
      const p=a.position,yaw=a.mesh.rotation.y
      const x=p.x+sin(yaw)*dt*v,z=p.z+cos(yaw)*dt*v
      if(v>.001&&solver.possible(a,p,x,z)){
        p.set(x,r.floor(x,.12,z),z)
        a.speed=r.speed=v
      }else a.speed=r.speed=0
      return
    }
    if(r.age<r.run||!r.station&&a.position.y<.071&&r.age<6.83){
      solver.move(r,dt,false)
      return
    }
    a.speed=r.speed=0
    if(r.mode!=='calm'){
      a.fleeing=false
      r.mode='calm'
    }
    if(r.route){
      if(a.position.y<=.07){r.run=r.age+.67;r.mode='start';a.fleeing=true;return}
      if(r.age>=r.run+r.hold)finish(r)
    }else if(r.driver){
      if(r.age<r.run+1.5)a.mesh.rotation.y+=bearing(
        atan2(r.alarmX-a.position.x,r.alarmZ-a.position.z),a.mesh.rotation.y)*damp(3.1,dt)
    }else if(r.age>r.run+1.82){
      r.think=0
      r.mode='return'
      regroup(r,dt)
    }
  }
  function advance(dt,eye,player,car,transfer){
    barriers.length=0
    listener=player
    underground=player.y< -1.1
    const focus=walks.downFocus
    path.step(player,car,focus)
    if(focus){
      barriers.push(player.x,player.z,(player.x+focus.x)*.5,(player.z+focus.z)*.5,focus.x,focus.z)
    }
    ear=max(0,ear-dt)
    arrivals(dt)
    if(transfer?.occupied&&transfer.pull?.tug&&transfer!==incident){
      incident=transfer
      const p=transfer.move?.position??transfer.c.position
      sound?.play?.('protest',p.x,p.y+1.23,p.z,1)
      panic(p.x,p.z,12.4,'theft')
    }
    const impact=car?.impact
    if(impact&&impact!==collision){
      collision=impact
      if(impact.power>3.8&&impact.clock<.26)
        panic(impact.x,impact.z,min(15,4+.74*impact.power),'collision')
    }
    for(const r of active){
      const a=r.actor,p=a.position
      const far=p.distanceToSquared(eye)
      if(r.station)r.path.step(player,null,focus)
      if(!a.officer&&far>64.96**2){
        finish(r,true);continue
      }
      r.age+=dt
      // Keep an incident intact while the player watches. Reclaim the
      // costume only after a long absence behind the camera, safely past
      // the near-cast boundary. Dispatch manages its own officers.
      if(a.defeated&&!a.officer&&r.age>46&&far>34**2&&house?.camera){
        const m=house.camera.matrixWorld.elements
        const behind=(p.x-eye.x)*m[8]+(p.y-eye.y)*m[9]+(p.z-eye.z)*m[10]
        r.unseen=behind>3?(r.unseen||0)+dt:0
        if(r.unseen>5.8){finish(r,true);continue}
      }else r.unseen=0
      if(r.voice&&r.age>=r.callAt){
        sound?.play?.(r.voice,p.x,p.y+1.48,p.z,.92)
        r.voice=null
      }
      if(a.down){
        if(!r.externalLanding)(r.path??path).flight(r,dt)
        tumble(r)
        if(!r.landed&&r.age>=r.duration*(a.defeated?.834:.414)){
          r.landed=true
          if(r.power>.421)sound?.play?.('fall',p.x,p.y,p.z)
        }
        if(!a.defeated&&r.age>1.254*r.duration){
          a.down=false
          if(r.sphere){a.mesh.boundingSphere=r.sphere;r.sphere=null}
          // The closing step already meets the live walk marks.
          if(a.officer){recoverOfficer(a);continue}
          react(r,r.alarmX,r.alarmZ,true)
        }
      }else escape(r,dt)
      // Remember the shoulders and shoes for the pavement courtesy pass.
      // No extra obstacles are stamped into normal street traffic.
      if(p.y< -1.1)continue
      if(a.down||a.released)barriers.push(p.x,p.z)
      if(a.down&&a.defeated&&r.age>.293){
        const d=.565*smooth(r.age/r.duration)
        const u=sin(r.yaw)*d,v=cos(r.yaw)*d
        barriers.push(p.x+u,p.z+v,p.x-u,p.z-v)
      }
    }
    for(const a of officers)if(a.active&&!a.down&&!a.seatedPatrol&&a.position.y>= -1.1)barriers.push(a.position.x,a.position.z)
    shadow(eye)
    drops.update(eye)
  }
  function footing(x,z,r,out){
    if(!fallen.length)return false
    const y=listener?.y??.12
    return footProbe(fallen,x,z,r,out,inTerminal(x,y,z)?y:.12)
  }
  function occupied(x,z,r,except,y=except?.position.y??.12){
    if(y< -1.1)for(const a of platform){
      if(a!==except&&a.active&&!a.down&&abs(y-a.position.y)<1.22&&dist(x,z,a.position)<(r+.223)**2)return true
    }
    for(const a of officers){
      if(a!==except&&a.active&&!a.down&&!a.seatedPatrol&&abs(y-a.position.y)<1.22&&dist(x,z,a.position)<(r+.226)**2)return true
    }
    for(const i of active){
      const a=i.actor,p=a.position
      if(!a.active||a===except||abs(y-p.y)>1.22)continue
      if(i.driver&&!a.down&&dist(x,z,p)<(r+.221)**2)return true
      if(!a.down)continue
      const u=x-p.x,v=z-p.z
      if(abs(u)>r+1.11||abs(v)>r+1.11)continue
      const w=sin(i.yaw),b=cos(i.yaw)
      const h=(a.defeated?.591:.176)*smooth(i.age/i.duration)
      const t=clamp(u*w+v*b,-h,h)
      if((u-w*t)**2+(v-b*t)**2<(r+.138)**2)return true
    }
    return false
  }
  function reset(){
    for(const r of active)finish(r,true)
    targets.length=fallen.length=0
    barriers.length=0
    shadow(null)
    drops.update(null)
    incident=collision=alarm=null
    ear=0
  }
  house?.release?.push(reset)
  return {advance,collect,targets,officers,recoverOfficer,hit,panic,strike,releaseDriver,placeFallenDriver,forgetDriver,occupied,footing,reset}
}
