import * as THREE from 'three'
import {reach} from './reach.js'
import {carriageSize} from '../city/lark.js'
import {fitLocalSeat} from './localSeats.js'
import { abs, angle, clamp, cos, damp, max, min, mix, sin, smooth } from './form.js'

// The Lark. The moving car and its doors own the clock. A passenger can
// reach any one of the four entrances from the aisle along the platform.
// Until they actually step through, the ordinary walking controls cancel.
const PI=Math.PI, aisle=-28.193, walk=1.719, across=1.493
const modes=['window','forward','following','saloon']
export function createLocal({camera,city,sound},hero,state,cast) {
  const t=city.elevated
  if(!t)return null
  const p=hero.position
  const frame={eye:new THREE.Vector3(),aim:new THREE.Vector3(),fov:61}
  const {eye,aim}=frame
  let summoned=false
  let phase='',stop=-1,door=2.34,dir=1,elapsed=0,startX=0,startZ=0,requested=false
  let view=0,pan=0,pitch=0,lens=0,drift=0,sway=0,first=false
  let crossing=false
  let stride=0,offset=0,deckZ=t.z
  const centre=()=>Math.sign(door)*carriageSize.pitch*.5
  const side=()=>Math.sign(centre()-door)
  const pole=s=>centre()-s*carriageSize.poleZ
  // A half step along the aisle brings the nearest upright comfortably
  // within reach. The fingers let go before the first step off the train.
  const grip={s:1,k:0,x:0,z:0}
  function hold(a,time){
    const entering=phase==='aboard'
    if(!entering&&phase!=='stepping out')return
    const k=entering?smooth((elapsed-.32)/.751):1-smooth(elapsed/.371)
    a.railGrip=null
    if(k<=0)return
    const {bones,rig}=a
    const s=side(),yaw=hero.mesh.rotation.y
    grip.k=k;grip.s=s;grip.x=t.x-carriageSize.poleX;grip.z=t.z+pole(s)
    a.railGrip=grip
    const arm=s*(.035+.016*(1-k))
    const x=grip.x-p.x,z=grip.z-p.z
    const u=x*cos(yaw)-z*sin(yaw)+arm,v=x*sin(yaw)+z*cos(yaw)
    const chest=bones[rig.chest]
    chest.rotation.z+=k*(.041*s+.016*drift*sin(1.27*sway))
    chest.rotation.y+=k*.178*s
    chest.rotation.x+=k*.053
    reach(a,s,[u,1.399,v-.084],[s*.59,-1,-.15],[-1.739,s*.096,0],k,.944)
  }

  // Faces look up from the evening paper as the doors open. The passengers
  // stay on the same carriage, including during the approach from the
  // street below. They share the existing cast's meshes and distance cuts.
  const travelers=[]
  if(cast){
    for(const [index,[x,z,role,hat,variant]] of [
      [ .921,-3.984,'reader',true,1],
      [-.932,-5.942,'gent',false,2],
      [ .939, 6.933,'gent',true,1],
      [-.927, 5.575,'gown',false,4]
    ].entries()){
      const loosePages=role==='reader'&&!!cast.house&&!!globalThis.document
      const a=cast.add({role,hat,variant,loosePages,railDress:role==='gown',street:true,seat:.466,seed:5.421+2.63*index},
        t.x+x,t.y,t.z+z,x>0?-PI/2:PI/2)
      const flick=fitLocalSeat(a,cast.house)
      a.afterPose=(actor,time)=>{
        const {bones,rig,seed}=actor
        const reading=role==='reader'
        const notice=smooth((t.open-.17)/.74)
        const glance=smooth((sin(.683*time+seed)-.355)/.631)
        const head=bones[rig.head],chest=bones[rig.chest]
        const turn=(1-.42*glance)*notice
        head.rotation.y+=(index%2===0?.375:-.84)*turn+.286*glance
        head.rotation.x-=(reading?.273:.044)*turn+.044*glance
        chest.rotation.y+=.16*turn*(index<2?1:-1)
        chest.rotation.z+=sin(1.69*time+seed)*.029*t.speed/15.3
        flick?.(time,chest.rotation.z,t.wait,t.z)
      }
      travelers.push({a,z})
    }
  }
  function prepare(dt,time){
    t.prepare(dt,time)
    // A planted heel is stored in world space. Carry its contact point
    // and the previous stride origin with the floor, even when the body
    // is outside the window camera. The step down the aisle stays local.
    const dz=t.z-deckZ,steps=hero.steps
    deckZ=t.z
    if(phase==='aboard'&&dz&&steps?.z!==undefined){
      steps.z+=dz
      if(steps[1].z!==undefined)steps[1].z+=dz
      if(steps[-1].z!==undefined)steps[-1].z+=dz
    }
    for(const {a,z} of travelers){
      a.position.z=t.z+z
      a.active=abs(camera.position.y-t.y)<26&&abs(a.position.z-camera.position.z)<58
    }
  }
  function soundAt(key){sound?.play?.(key,p.x,p.y+.77,p.z)}
  function station(){
    if(abs(p.y-t.y)>.128||p.x< -29.505||p.x> -27.059)return -1
    for(let i=0;i<t.stops.length;i++)if(abs(t.stops[i].z-p.z)<11.242)return i
    return -1
  }
  function mode(){return phase==='aboard'?modes[view]:phase}
  function release(){
    state.elevated=requested=first=crossing=summoned=false
    state.elevatedPhase=''
    hero.railGrip=hero.afterPose=null
    offset=stride=0
    hero.stair=0
    hero.stairRun=null
    phase=''
    elapsed=pan=pitch=drift=lens=sway=view=0
    stop=-1
  }
  function spawn(){
    // A moving train is already out on the line. Let a direct visitor
    // catch that ride instead of waiting through an empty platform.
    const course=t.stop<0?t.destination:t.stop
    return [aisle,t.y,t.stops[course].z+2.34,PI/2,null]
  }
  function begin(key){
    hero.stair=0
    hero.stairRun=null
    deckZ=t.z
    phase=state.elevatedPhase=key
    state.elevated=true
    hero.afterPose=hold
    crossing=key==='stepping in'||key==='stepping out'
    elapsed=0
    startX=p.x
    startZ=p.z
    if(crossing) {
      t.call(stop)
    }
  }
  function invite(){
    return !phase&&station()>=0
  }
  function board(warp=false,inside=false) {
    if(phase)return
    stop=station()
    if(stop<0)return
    dir=stop===0?1:-1
    door=t.doors.reduce((a,b)=>abs(t.stops[stop].z+b-p.z)<abs(t.stops[stop].z+a-p.z)?b:a)
    first=inside
    if(warp&&t.stop<0){
      dir=t.dir
      door=dir*2.34
      offset=.691
      stop=t.destination
      p.set(t.x-.458,t.y+carriageSize.carpet,t.z+door)
      hero.mesh.rotation.y=.2*dir-PI/2
      begin('aboard')
      return
    }
    t.call(stop)
    begin('approach')
  }
  function docked(){return t.stop>=0&&t.open>.96}
  function exit(index) {
    stop=index
    requested=true
    t.call(stop)
    if(docked())begin('stepping out')
  }
  function act(code){
    if(code==='KeyC'){
      if(phase==='aboard'){
        view=(view+1)%modes.length
        pan=pitch=lens=drift=0
      }else first=!first
      return
    }
    if(code!=='KeyE')return
    if(phase==='approach'||phase==='waiting'){
      release()
    }else if(phase==='aboard'){
      if(requested)requested=false
      else if(t.stop!==-1)exit(t.stop)
      else {requested=true;soundAt('bell')}
    }
  }
  function look(dx,dy){
    pan=clamp(pan-dx*.0043,-5*PI,5*PI)
    pitch=clamp(pitch+dy*.0036,-1.104,1.178)
  }
  function zoom(dy){lens=clamp(lens+dy*.121,-16,11)}
  function orient(yaw,level){
    const a=yaw+pan,b=clamp(level+pitch,-1.246,1.28)
    aim.set(sin(a)*cos(b),-sin(b),cos(a)*cos(b)).add(eye)
  }
  function walkTo(x,z,dt){
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
    if(d<.001)return true
    const pace=walk*min(1,.193+elapsed*4.2)
    const step=min(1,pace*dt/d)
    p.x+=step*dx
    p.z+=step*dz
    hero.mesh.rotation.y=angle(hero.mesh.rotation.y,Math.atan2(dx,dz),damp(12.4,dt))
    return step===1
  }
  function atStation(narrow){
    const sill=t.stops[stop].z+door
    const side=door<0?-1:1
    const tween=clamp((p.x-aisle)/(t.x-.458-aisle))
    const stepping=phase==='stepping in'||phase==='stepping out'
    const outbound=phase==='stepping out'
    // Several metres of platform are visible behind the coat as it
    // crosses the threshold. The camera stays inside the canopy.
    const az=clamp((stepping?sill:p.z)-side*(2.031+.552*narrow),t.stops[stop].z-10.95,t.stops[stop].z+10.95)
    if(first){
      eye.set(p.x,t.y+1.638,p.z)
      orient(stepping?(outbound?-1:1)*PI/2:angle(hero.mesh.rotation.y,PI/2,.412),.064)
      frame.fov=68
    } else {
      let q=stepping?tween:0
      eye.set(-29.041+.293*q,t.y+1.478+.094*q,az)
      aim.set(p.x+.443-.263*q,t.y+1.102+.103*q,p.z+.228*side)
      if(pan||pitch){
        const a=Math.atan2(aim.x-eye.x,aim.z-eye.z)
        const h=Math.atan2(eye.y-aim.y,Math.hypot(aim.z-eye.z,aim.x-eye.x))
        orient(a,h)
      }
      frame.fov=(stepping?61.26-3.71*q:63)+6*narrow
    }
  }
  function advance(dt,time) {
    if(!phase)return null
    elapsed+=dt
    const narrow=clamp((1.34-camera.aspect)/.82)
    hero.look*=1-damp(3.91,dt)
    hero.nod*=1-damp(4.88,dt)
    const sill=t.stops[stop].z+door
    // The platform bell reaches the opposite layover while the passenger
    // is walking to a door, even if that walk began before the train stopped.
    if((phase==='approach'||phase==='waiting')&&t.stop!==-1&&t.stop!==stop&&!summoned){
      t.call(stop)
      summoned=true
    }
    if(phase==='approach'){
      const at=walkTo(aisle,sill,dt)
      if(at)begin('waiting')
    }
    if(phase==='waiting'){
      hero.mesh.rotation.y=angle(hero.mesh.rotation.y,PI/2,damp(6.49,dt))
      if(t.stop===stop&&t.open>.954)begin('stepping in')
      else if(t.stop===stop&&t.wait<1.33)t.call(stop)
    }
    if(phase==='aboard'&&requested&&t.stop!==-1)exit(t.stop)
    if(crossing) {
      const boarding=phase==='stepping in'
      const heading=boarding?PI/2:-PI/2+.381*side()*smooth(1-elapsed/.421)
      hero.mesh.rotation.y=angle(hero.mesh.rotation.y,heading,damp(11.43,dt))
      const goal=boarding?t.x-.458:aisle
      // Settle onto the brass threshold without exceeding walking pace.
      const span=abs(goal-startX)/across+.323
      const u=clamp((elapsed-(boarding?.151:.574))/span),h=.17
      const d=u<h?u*u/(2*h):u>1-h?1-h-(1-u)*(1-u)/(2*h):u-h*.5
      const blend=d/(1-h)
      const x=mix(startX,goal,blend)
      const deck=carriageSize.carpet*smooth((x-t.x+1.413)/.281)
      p.set(x,t.y+deck,mix(startZ,sill,boarding?blend:smooth((elapsed-.274)/.581)))
      if(u>=1){
        if(!boarding){
          p.set(aisle,t.y,sill)
          release()
          return null
        }
        pan=pitch=lens=0
        offset=0
        begin('aboard')
        first=false
      }
    }
    if(phase==='aboard'){
      if(t.stop===-1)dir=t.dir
      const speed=t.speed/15.31
      sway+=dt*(.773+speed*4.281)
      drift=mix(drift,speed,damp(3.2,dt))
      const last=offset
      offset=max(offset,.691*smooth(elapsed/.786))
      stride=dt>0?abs(offset-last)/dt:0
      p.set(t.x-.458,t.y+carriageSize.carpet,t.z+door+side()*offset)
      const shoulder=-PI/2+.394*side()+.017*sin(1.36*sway)
      hero.mesh.rotation.y=angle(hero.mesh.rotation.y,shoulder,damp(3.5,dt))
      hero.look=.156*sin(time*1.11)+.119*dir
      hero.nod=.047*sin(time*1.41)
      cabin(narrow,time)
    } else atStation(narrow)
    frame.fov=clamp(frame.fov+lens,38,84)
    return frame
  }

  function cabin(narrow,time){
    // The passing regional runs on the east rail. The west windows look
    // back down on the avenues, through the verticals of the trestle.
    const motion=camera.userData.reducedMotion?0:1
    const lift=motion*drift*(.009*sin(2.94*sway)+.004*cos(7.76*sway))
    const roll=motion*drift*.014*sin(1.83*sway)
    const side=door<0?-1:1
    if(view===0){
      // Align the nameplate with the bay, never the window post, while
      // stopped. Let the angle open a little as the brickwork glides by.
      const running=smooth(t.speed/11)
      const angle=abs(door)>4?.539-.08*running:.101+.267*running
      const yaw=-PI/2+angle*side+motion*.013*sin(sway*.51)
      const x=t.x-.546+roll
      const window=t.z+(abs(door)>4?6.999:4.021)*side
      eye.set(x,t.y+1.502+lift,window-(x-t.x+1.262)*Math.tan(yaw+PI/2))
      orient(yaw,.141+motion*.007*cos(sway*.75))
      frame.fov=63+7*narrow
    } else if(view===1){
      eye.set(t.x+roll,t.y+1.616+lift,t.z+dir*9.648)
      orient(dir>0?0:PI,.049)
      frame.fov=64+6*narrow
    } else if(view===2){
      // From the platform end the marker lamps sit below the canopy.
      // Rise before reaching the signal bridge and during the turnaround.
      const turn=t.stop===-1?0:smooth((8.41-t.wait)/6.932)
      const reverse=t.stop!==-1&&dir!==t.dir?turn:0
      const a=clamp(.422+pan,.032,.905)
      const b=clamp(.314+pitch,.252,.765)
      const z=-dir*cos(PI*reverse)*(16.544+1.48*narrow+2.37*cos(a))
      // Keep the tail lamps in sight as the train pulls clear of the
      // canopy. A lift driven by speed alone used to frame only the roof.
      const from=t.stops[dir>0?0:1].z,to=t.stops[dir>0?1:0].z
      const clear=min(smooth((abs(t.z-from)-10.7)/13.4),smooth(abs(t.z-to)/10.2))
      const crane=max(clear,smooth(sin(reverse*PI)*1.54))
      // The low end of a hand tilt still clears the enamel dial on the
      // outside landing when the southbound camera reverses.
      const height=max(2.561,1.566+18*sin(b)-4.34*(1-crane)+5.83*sin(reverse*PI))
      const distance=min(abs(t.z+z-from),abs(t.z+z-to))
      const room=max(smooth((height-4.848)/3.921),smooth((distance-11.721)/12))
      const x=-min(6.92,max(6.35*(1-room),16*sin(a)+6*sin(PI*reverse)))
      eye.set(t.x+x,t.y+height,t.z+z)
      aim.set(t.x,t.y+1.67-.032*narrow,t.z+dir*2.092*cos(PI*reverse))
      frame.fov=52.5+4.81*narrow
    } else {
      const facing=abs(door)>4?side:-side
      eye.set(t.x+.196+roll,t.y+1.407+lift,p.z-3.713*facing)
      orient((facing===1?0:PI)-.196*facing,.033-.016*narrow)
      frame.fov=57+8*narrow
    }
  }
  // A 263 mm tread and two short returns at each landing. Tuck the
  // walking cycle into the stairs without changing gait on a pavement
  // below the platform or when crossing the connecting passage.
  function pace(run,dt) {
    const x=p.x,z=p.z-(p.z<24?t.stops[0].z:t.stops[1].z)
    const lower=abs(x+32.14)<.777&&p.y<6.85
    const upper=abs(x+30.264)<.777&&p.y>6.19&&p.y<13.2
    let weight=0
    if((lower||upper)&&z> -1.73&&z<10.15){
      weight=smooth((z+1.73)/.674)*smooth((10.15-z)/.674)
    }
    hero.stair=mix(hero.stair||0,weight,damp(17,dt))
    if(hero.stair<.001)hero.stair=0
    return mix(run?4.32:1.53,run?2.184:.941,hero.stair)
  }
  function status(target) {
    const parked=station()
    if(!phase){
      if(target==='elevated'&&parked!==-1){
        state.station=t.stops[parked].name
        state.place='elevated'
        state.hint=t.stop===parked?'E  ·  Board for '+t.stops[1-parked].name:'E  ·  Call The Lark'
      }else if(p.y>.5&&p.y<14&&p.x< -26&&p.x> -34&&t.stops.some(s=>abs(p.z-s.z)<11.5))state.place='street'
      return
    }
    state.station=t.stops[phase==='aboard'?(t.stop>=0?t.stop:t.destination):stop].name
    state.place='elevated'
    state.vehicle='The Lark'
    state.speed=t.speed
    state.firstPerson=phase==='aboard'?view<2:first
    if(phase==='aboard'){
      const action=t.stop>=0?'E  ·  Alight at '+state.station:
        (requested?'E  ·  Cancel stop at ':'E  ·  Request ')+state.station
      state.hint=action+'      C  ·  Change view'
    }else if(crossing)state.hint=phase==='stepping in'?'Boarding The Lark':'Arriving at '+state.station
    else if(t.stop===stop)state.hint='E  ·  Cancel boarding'
    else state.hint='E  ·  Cancel pickup      Arrives in '+Math.ceil(t.seconds(stop,true))+' s'
  }
  return {
    spawn,board,invite,pace,act,release,status,advance,look,zoom,
    prepare,
    get active(){return !!phase},
    get waiting(){return phase==='approach'||phase==='waiting'},
    get stride(){return stride},
    get riding(){return phase==='aboard'},
    get visible(){return phase==='aboard'?view>=2:!first},
    get mode(){return mode()},
    get exitYaw(){return door<0?.092:-.29}
  }
}
