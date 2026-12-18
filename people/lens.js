import * as THREE from 'three'
import { cabinWeight, createFootCamera } from './footCamera.js'
import { portraitExit } from './portraitExit.js'
import { rearFrame, rearDistance, rear } from './rearCamera.js'
import { saxOffset } from '../render/atelier.js'
import { abs, angle, clamp, cos, damp, max, min, mix, sin, smooth } from './form.js'

const PI=Math.PI
const vector=()=>new THREE.Vector3()

// A view is position, point of interest and vertical field of view. The focal
// lengths below are shared by in-world interactions and the continuous tour.
export function composition(name,t,aspect,out) {
  const drift = sin(t*.41)
  const narrow = clamp((1.54-aspect)/.96)
  switch(name) {
    case 'sax':
      out.eye.set(-1.811-.127*narrow+.021*drift,97.418-.047*narrow+.014*sin(.47*t),saxOffset-7.199+.245*narrow+(.039-.021*narrow)*cos(t*.29))
      out.aim.set(-2.574-.245*narrow+.02*drift,97.459-.079*narrow+.008*sin(.38*t),saxOffset-9.554+.451*narrow)
      out.fov=39.18+10.099*narrow
      break
    case 'bar':
      out.eye.set(7.864-.386*narrow+.038*drift,97.486+.007*narrow+.012*sin(.44*t),.2+.838*narrow)
      out.aim.set(8.227-.141*narrow+.029*drift,97.302+.131*narrow,4.423)
      out.fov=39.6+20.9*narrow
      break
    case 'window': {
      // Preserve the headroom over the balloon and the lamp on each side
      // of the drinks table, including on wide displays.
      const wide=clamp((aspect-.731)/.856)
      out.eye.set(-5.69+2.75*narrow+.093*drift+.192*wide,97.64+.092*narrow,5.383+.088*drift)
      out.aim.set(-12.48,98.42+.134*narrow+.102*wide,5.49+.138*narrow)
      out.fov=46+17.6*narrow+7.637*wide
      break
    }
    case 'piano':
      out.eye.set(-5.624+.079*drift,97.367,-3.973+.317*narrow)
      out.aim.set(-6.93,97.048,-5.56)
      out.fov=43+15*narrow
      break
    case 'performance': {
      // Front ivory lip to music stand, seen from just ahead of the player.
      const tall=clamp((1.64-aspect)/1.10)
      const width=.396+.177*clamp((aspect-.60)/1.05)
      out.eye.set(-6.64-.195*tall,97.51-.021*tall,-5.551)
      out.aim.set(-7.124-.091*tall,96.882,-5.551)
      out.fov=Math.atan(max(.316,width/aspect)/out.eye.distanceTo(out.aim))*360/PI
      break
    }
    case 'meridian':
      out.eye.set(39.47+.096*drift,97.66,-4.78)
      out.aim.set(49.2,98.7,1.38)
      out.fov=49+15*narrow
      break
    case 'clock':
      out.eye.set(46.3+.142*drift,97.96,38.94)
      out.aim.set(48,100.77,53.3)
      out.fov=56+15*narrow
      break
    case 'plan':
    case 'directory':
      if(name==='plan') {
        out.eye.set(4.052,97.802,9.958)
        out.aim.set(4.052,97.802,12.453)
      } else {
        out.eye.set(0,1.922,8.893)
        out.aim.set(0,1.922,12.45)
      }
      out.fov=max(39.9,Math.atan(1.31/(2.495*aspect))*360/PI)
      break
    case 'cinema':
      out.eye.set(48,1.691,49.2)
      out.aim.set(48,3.51,59.32)
      out.fov=max(35.4,Math.atan(4.32/(10.273*aspect))*360/PI)
      break
    case 'monarch':
      out.eye.set(-48.19+.147*drift,1.573+.063*sin(t*.234),12.138)
      out.aim.set(-48,1.432,7.27)
      out.fov=max(42.4,Math.atan(3.11/(4.91*aspect))*360/PI)
      break
    case 'skyline':
      out.eye.set(4.861-.414*narrow+.023*drift,98.399+.183*narrow,-9.707+1.255*narrow)
      out.aim.set(6.342-.025*narrow,97.758-.146*narrow,-15.98+.338*narrow)
      out.fov=48.554+2.967*narrow
      break
  }
  return out
}

export function createLens(camera,city,vehicleClear,getTraffic) {
  const foot=createFootCamera(city,vehicleClear,getTraffic)
  const release=portraitExit(camera,city,vehicleClear)
  let leaving=false,carried=null
  const goal = {eye:vector(),aim:vector(),fov:47}
  const centre=vector(), ray=vector(), axis=vector(), pos=vector()
  const director = new THREE.PerspectiveCamera()
  let yaw=PI, pitch=.134, length=3.12, desired=3.12, close=false, snap=true
  let fall=0,takeoff=0
  let focus='sax', focusTime=0, transition=0, control=0, radius=3, fov=47
  let rise=0, preferredClose=false
  const last=vector(), slope=vector(), lastCar=vector()
  let following=null, wasWalking=false
  let bearing=PI, gait=0, framing=0, arrival=0, level=true, settling=false
  let incline=0, ceiling=0, verticalLag=0, climb=0

  function frame(name,instant=false) {
    leaving=!!focus&&!name&&!instant&&!preferredClose
    carried=null
    focus=name
    focusTime=0
    transition=instant?0:1
    snap=instant
    // A composed shot temporarily borrows the camera. Returning to free
    // movement restores the perspective chosen by the player.
    close=!name&&preferredClose
    if(close)snap=true
  }
  function reset(direction=PI,elevation=.134,subject=null,rest=null) {
    yaw=direction
    pitch=elevation
    radius=length=desired=rest?.zoom??3.12
    fall=takeoff=0
    bearing=yaw
    gait=arrival=incline=ceiling=verticalLag=climb=0
    framing=rest?.framing??0
    foot.reset()

    slope.set(0,0,0)
    level=true
    settling=false
    frame(subject,true)
    control=0
  }
  // A scripted ride can ease straight into the real shoulder framing,
  // including a player's prior zoom and any wall behind the arrival.
  // Sample once, off-camera. The active orbit and its springs stay live.
  function sampleExit(position,direction,elevation,firstPerson=preferredClose) {
    const eye=new THREE.PerspectiveCamera(camera.fov,camera.aspect,camera.near,camera.far)
    eye.userData.reducedMotion=camera.userData.reducedMotion
    const probe=createLens(eye,city,vehicleClear,getTraffic)
    probe.reset(direction,elevation,null,{zoom:desired,framing})
    if(firstPerson)probe.toggle(true)
    probe.update(0,0,{position,speed:0,walk:0,stride:0},null,false,null)
    const aim=eye.getWorldDirection(vector()).multiplyScalar(4).add(eye.position)
    return {eye:eye.position,aim,fov:eye.fov}
  }
  function resumeWalk(direction,elevation) {
    reset(direction,elevation,null,{zoom:desired,framing})
  }
  function leaveView(direction,elevation,inLift=false) {
    resumeWalk(direction,elevation)
    if(!close) {
      snap=false
      leaving=true
      if(inLift)carried=city.liftY
      transition=1
    }
  }
  function cancel() {
    if(focus) frame(null)
  }
  function look(dx,dy) {
    if(dy)settling=false
    if(dy&&level) {
      pitch-=incline
      incline=0
      level=false
    }
    yaw -= dx*.0046
    pitch = clamp(pitch+dy*.0037,close?-1.51:-1.17,close?1.512:1.09)
    control = 2.2
  }
  function zoom(amount) {
    desired=clamp(desired+amount*.005,1.71,5.3)
  }

  // Sweep ahead of a turning chase camera. An open doorway can be clear
  // now and closed by the jamb only a few frames later. Shorten the arm
  // and pick up height before it gets there, then let it back out slowly.
  let lastTurn=0,offsetX=0,offsetZ=0
  const parked={}
  let inset=0,side=0
  function space(x,y,z,heading,pitch,dist,future) {
    const dx=-sin(heading)*cos(pitch),dy=sin(pitch),dz=-cos(heading)*cos(pitch)
    const count=Math.ceil(dist/(future?.263:.15))
    const size=future?.312:.153
    for(let i=1;i<=count;i++){
      const t=dist*i/count
      pos.set(x+dx*t,y+dy*t,z+dz*t)
      // Look over a close roof before it reaches the sightline. Farther
      // back, a moving coach may already be gone by the time we turn.
      if(!city.cameraClear(pos.x,pos.y,pos.z,size,dist-t>(future?2.18:.63),true)||
        (!future||t<3.6)&&!vehicleClear(pos))
        return max(.037,dist*(i-1)/count-.038)
    }
    return dist
  }
  function crane(car,dist,turn,tilt,dt) {
    const {x,y,z}=goal.aim
    const track=following===car&&dt>.0001&&!snap
    const velocity=track?clamp((angle(lastTurn,turn,1)-lastTurn)/dt,-4.3,4.3):0
    lastTurn=turn
    const time=track?min(.292,1.972/max(1,Math.abs(car.speed))):0
    const dx=(car.position.x-lastCar.x)/max(.001,dt)
    const dz=(car.position.z-lastCar.z)/max(.001,dt)
    const ahead=clamp(time*(Math.abs(velocity)*6+Math.hypot(dx,dz))*.538)
    // Projecting canopies sometimes leave less than a hand's width
    // above the roof. Ease the pivot toward the open side of the kerb.
    const {x:cx,z:cz}=car.position
    let sx=0,sz=0
    if(!city.cameraClear(cx,y+1.358,cz,.581,false,true)){
      for(let i=0;i<8;i++){
        const a=i*PI*.25
        if(city.cameraClear(cx+.68*sin(a),y+1.358,cz+.68*cos(a),.279,false,true)) {
          sx+=sin(a)
          sz+=cos(a)
        }
      }
    }
    const mag=Math.hypot(sx,sz)
    const shift=mag>1.32?1.047/mag:0
    const bias=track?damp(shift?6.68:4.847,dt):1
    offsetX=mix(offsetX,sx*shift,bias)
    offsetZ=mix(offsetZ,sz*shift,bias)
    const hood=clamp(Math.hypot(offsetX,offsetZ)/1.047)
    const px=x+offsetX,pz=z+offsetZ
    let clear=space(x,y,z,turn,tilt,dist,false)
    let range=clear
    if(ahead>.032){
      const n=Math.ceil(4*ahead)
      for(let j=1;j<=n;j++){
        const t=j*time/n
        const h=turn+velocity*t
        const px=x+t*dx+.45*(sin(h)-sin(turn))
        const pz=z+t*dz+.45*(cos(h)-cos(turn))
        const near=space(px,y,pz,h,tilt,dist,true)
        if(near<dist)range=min(range,near)
      }
    }
    const tight=clamp((4.53-range)*.53)
    // As the car spins close to a facade, keep the whole roof readable.
    // Trade elevation for distance before the end of the arm hits a wall.
    const pinch=smooth((3.9-range)/1.94)
    const request=max(tight*max(0,1.078+.252*pinch-tilt),hood*max(0,1.261-tilt))
    const lift=track?mix(ceiling,request,damp(ceiling<request?9.2:4.27,dt)):request
    const level=min(1.37,tilt+max(lift,hood*(1.257-tilt)))
    ceiling=lift
    const span=min(dist,max(3.594+1.07*pinch,min(mix(dist,4.574,hood),range)))
    if(lift>.004||hood>.002)clear=space(px,y,pz,turn,level,dist,false)
    const r=min(clear,span)
    radius=track?min(clear,mix(radius,r,damp(r<radius?9.14:5.36,dt))):r
    ray.set(-sin(turn)*cos(level),sin(level),-cos(turn)*cos(level))
    goal.eye.set(px,y,pz).addScaledVector(ray,radius)
    goal.aim.set(px,y,pz)
    if(radius<3.763)goal.fov+=min(10,(3.763-radius)*7.4)
    goal.fov+=5.2*smooth((lift-.637)/.468)
  }
  function follow(dt,hero,car,riding,draw) {
    control=max(0,control-dt)
    // A quick wheel gesture can span the entire zoom range in one frame.
    // Move the boom's resting length at a finite speed. Its physical limit
    // still responds to walls immediately, even in the opposite direction.
    if(desired!==length) {
      length+=clamp((desired-length)*damp(13.5,dt),-5.62*dt,7.16*dt)
      if(abs(desired-length)<.0001)length=desired
    }
    const drive=!!car
    const p=drive?car.position:hero.position
    const speed=drive?Math.abs(car.speed):hero.speed
    const lift = drive||close?0:cabinWeight(p)
    const street=smooth((27-p.y)/20)
    const steps=hero.stair||0
    // During a parapet leap the camera has to clear the same railing as
    // the player. Follow the arc through the drop and retain enough space
    // below the shoes for the landing. A normal running hop stays level.
    const leap=!snap&&hero.longJump&&hero.airborne&&!riding
    const vy=leap?(p.y-last.y)/max(.001,dt):0
    fall=drive||snap||riding||close?0:mix(fall,leap?smooth((-vy+.53)/3.98):0,damp(vy<0?8.35:6.5,dt))
    if(snap||drive||close) {
      bearing=yaw
      incline=0
      slope.set(0,0,0)
      last.copy(p)
    }
    if(snap||drive) {
      // A camera cut keeps the composition reached on foot, including
      // the shorter arm used at the edge of a shop. reset owns arrivals.
      if(drive)framing=0

      arrival=Number(p.y<1&&p.z>17.35)
    }
    if(!drive) {
      if(draw&&level) {
        pitch-=incline
        incline=0
        level=false
        settling=pitch<.036||pitch>.125
      }
      // An untouched arrival frames the marquee above the street. Ease
      // to street height once. Even one vertical input takes priority.
      if(settling) {
        if(!draw)settling=false
        else pitch=mix(pitch,.062,damp(18.72,dt))
        if(Math.abs(pitch-.062)<.0007)settling=false
      }
      // Let the player leave the arrival shot at their own pace. Keep the
      // same walking composition across the whole street grid.
      const travel=speed*dt
      // Remember the grade in world space. Stopping or turning on the
      // staircase keeps the view underneath the illuminated entrance.
      if(!steps)slope.set(0,0,0)
      else if(travel>.001) {
        const grade=clamp((p.y-last.y)/travel,-.683,.683)
        slope.lerp(pos.subVectors(p,last).multiplyScalar(grade/travel),damp(Math.abs(grade)<.14?1.36:8.8,dt))
      }
      // Carry the cabin exactly. On foot, absorb the sharp edge of a
      // kerb or landing and let a small jump play inside the frame.
      verticalLag=riding||close||snap?0:clamp((verticalLag+p.y-last.y)*Math.exp(-(hero.airborne?5.2:12.6)*dt),-.39,.32)
      last.copy(p)
      gait=mix(gait,clamp((speed-1.85)/2.47),damp(4.7,dt))
      if(!close) {
        framing=mix(framing,1,damp(1.15,travel*(1-.82*lift)))
        if(level&&lift<.9&&pitch<.068)pitch=mix(pitch,.068,damp(.762,travel))
        // Orbit a rapid drag around the actor instead of cutting through
        // their body. Controls continue to use the undelayed heading.
        const rate=riding?3.45:11.6
        let delta=angle(bearing,yaw,1)-bearing
        if(riding&&abs(delta)>PI-.012&&abs(p.x)>.24)
          delta=Math.sign(p.x*cos(bearing))*abs(delta)
        bearing+=clamp(delta,-rate*dt,rate*dt)
      }
    }
    // Keep steering, collision checks and the physical suspension live.
    // Only remove the camera's own sway, speed zoom and impact response.
    const steady=camera.userData.reducedMotion
    const zoom=steady?0:drive?clamp((speed-2)/20):gait
    if(drive && control<=0) {
      yaw=angle(yaw,car.yaw,damp(close?7:3.65,dt))
      pitch=mix(pitch,close?.123-.028*zoom:.212,damp(3.1,dt))
    }
    // A parapet jump leaves at right angles to the rail. Follow that
    // turn on the way up so the camera passes through the same gap
    // between columns as the coat. Active free look always takes priority.
    let lead=0
    if(hero.longJump&&control<.17&&abs(pitch)<.425&&!drive&&!close&&!draw) {
      const d=angle(yaw,hero.mesh.rotation.y,1)-yaw
      lead=clamp(d,-.524,.524)*smooth((1.236-abs(d))/.563)*smooth((p.y-60)/26)
    }
    takeoff=snap||close||drive?0:takeoff+clamp((lead-takeoff)*damp(lead?7.11:4.83,dt),-1.53*dt,1.53*dt)
    const turn = drive||close ? yaw : bearing+takeoff
    const ahead = drive && close ? car.yaw : turn
    incline=level&&!drive&&!close?.613*steps*(slope.x*sin(turn)+slope.z*cos(turn)):0
    // On a switchback the heel can still be on a flat landing while
    // the boom is several steps up the return flight. Read the actual
    // risers behind the camera before walking backwards onto them.
    const flight=hero.stairRun
    let guide=0
    if(level&&steps&&flight&&!drive&&!close) {
      const s=(p.x-flight.x)*flight.u+(p.z-flight.z)*flight.v
      const grade=flight.riser/flight.tread
      const back=-flight.u*sin(turn)-flight.v*cos(turn)
      if(back>0) {
        const rise=smooth((s+1.23)/.96)*(.472+.528*smooth((flight.len-s+.47)/1.53))
        guide=(-.621*back*grade*rise-incline)*smooth(back/.936)
      }
      // Before crossing the landing, look for the rail between the two
      // runs. Arc over a low rail, never try to rise through the roof.
      const landing=max(smooth((s-flight.len+.39)/1.01),smooth((.68-s)/.92))
      if(landing) {
        const x=p.x-2.31*sin(turn)-.51*cos(turn),z=p.z-2.31*cos(turn)+.51*sin(turn)
        if(!city.cameraClear(x,p.y+1.74,z,.53,true)&&city.cameraClear(x,p.y+3.01,z,.18,true))
          guide=mix(guide,min(guide,-.635*grade-incline),landing)
      }
    }
    climb=!level||drive||close||snap?0:mix(climb,guide,damp(11.4,dt))
    incline+=climb
    let kick=0,shunt=0,hop=0
    if(car?.impact&&car.impact.clock<.737&&!steady){
      const t=car.impact.clock,strength=clamp((car.impact.power-1.84)/12)
      const spring=strength*Math.exp(-t*7.75)
      kick=spring*(.054*cos(29.4*t)-.009)
      shunt=spring*(-.624*cos(24.6*t)+.161*sin(33*t))
      hop=strength*.423*sin(4.262*t)*Math.exp(-t*1.24)
    }
    const tilt=pitch-incline+(level?.128*fall:0)+kick*(close?.43:1)
    axis.set(sin(turn)*cos(tilt),-sin(tilt),cos(turn)*cos(tilt))
    const wide=mix(arrival,street*.372,framing)
    const roam=!drive&&!close?framing*street*(1-.77*steps):0
    goal.fov = (close?(drive?71:64):drive?52:47+5*wide)+zoom*(drive?7.7:1.86)+clamp((1-camera.aspect)*17,0,9)+6.9*roam
    if(drive)goal.fov-=shunt*(close?1.66:5.1)
    // A wide frame can move in far enough to see the enamel and both
    // hands beside the hat. Keep the roomier framing on a steep pitch or
    // a narrow screen so that neither arm falls across the centre.
    const portrait=draw&&!close?smooth((camera.aspect-1.11)/.61)*(1-smooth((abs(tilt)-.268)/.59)):0
    if(lift)goal.fov=mix(goal.fov,61,lift)
    if(draw)goal.fov=mix(goal.fov,(close?64:42-2.83*portrait)+clamp(1.38-camera.aspect)*17,draw)
    if (close) {
      goal.eye.copy(p)
      goal.eye.y+=drive?1.314:1.652+(steady?0:(.0056+.0051*gait)*sin(hero.walk*Math.PI*4)*hero.stride)
      if(drive) {
        goal.eye.y+=car.lift*(steady?.12:.619)+kick*.36
        goal.eye.x+=.328*cos(ahead)-(.076+shunt*.14)*sin(ahead)
        goal.eye.z-=.328*sin(ahead)+(.076+shunt*.14)*cos(ahead)
      }
      goal.aim.copy(goal.eye).addScaledVector(axis,2)
      return
    }
    let offset=mix(.33,min(.826+.191*wide,(.51+.072*wide)*camera.aspect),street)
    offset=mix(offset*(1-.688*steps)*(1-.385*roam),.32,lift)
    let dist=drive?3.2+length*1.11+.826*zoom+shunt:mix(length+.781*wide+.289*zoom+1.159*roam,1.78,lift)
    centre.copy(p)
    centre.y+=drive?1.24+hop+(steady?0:.24*car.lift):mix(1.186+.308*wide-.086*framing+.029*zoom+.528*roam,1.45,lift)
    if(!drive) {
      centre.y-=verticalLag+fall*(.411+.255*street)
      goal.fov+=fall*3.67
    }
    // Keep the centre line stable while easing over the shoulder. The
    // ordinary vehicle and wall sweeps also run during this move.
    if(draw) {
      centre.y=mix(centre.y,1.657+p.y+.051*portrait,draw)
      // In portrait the sight must still clear the knuckles. Pull back
      // slightly so the hat and the edge of the coat remain in frame.
      const narrow=clamp((.969-camera.aspect)/.529)
      offset=mix(offset,clamp(.379*camera.aspect+.012,.362,.635)-.081*portrait,draw)
      dist=mix(dist,1.382-.291*portrait+.747*narrow+.188*(length-3.12),draw)
    }
    if(!drive) {
      ceiling=0
      const down=hero.collapseFocus?hero.collapse||0:0
      radius=foot.follow(goal,p,turn,mix(tilt,.46,down),mix(centre.y-p.y,1.57,down),
        mix(dist,3.28,down),mix(offset,.16,down),draw*(1-down),riding,dt,snap,flight,vy)
      if(down) {
        // Follow the moving centre of mass through a fall. Match lengths
        // before interpolating so the final turn doesn't happen all at once.
        const focus=hero.collapseFocus
        ray.subVectors(goal.aim,goal.eye).setLength(max(.24,goal.eye.distanceTo(focus)))
        goal.aim.addVectors(goal.eye,ray).lerp(focus,down)
        goal.fov=mix(goal.fov,49.6,down)
      }
      return
    }
    // Continue the boarding move smoothly when control returns. Let the
    // dolly back out as the car clears the kerb or the driver looks away.
    const weight=(1-smooth((speed-1.2)/3))*(1-smooth((abs(angle(turn,car.yaw,1)-turn)-.2)/.93))
    if(weight)rearFrame(parked,city,car,camera.aspect)
    const release=following===car&&!snap?damp(7.36,dt):1
    inset=mix(inset,weight?parked.inset*weight:0,release)
    side=mix(side,weight?parked.side*weight:0,release)
    goal.aim.copy(centre)
    goal.aim.y-=rear.lower*inset
    goal.fov+=rear.widen*inset
    goal.aim.x+=sin(turn)*.45
    goal.aim.z+=cos(turn)*.45
    crane(car,rearDistance(dist,inset,camera.aspect),turn+rear.angle*side,tilt+rear.raise*inset,dt)
  }
  function update(dt,time,hero,car,riding,tourView,draw=0,pulse=0) {
    if(!camera.userData.reducedMotion)focusTime+=dt
    const walking=!tourView&&!focus&&!car&&!close
    wasWalking=walking
    if(!walking)foot.reset()
    if (tourView) {
      incline=0
      goal.eye.copy(tourView.eye)
      goal.aim.copy(tourView.aim)
      goal.fov=tourView.fov
      ray.subVectors(goal.aim,goal.eye).normalize()
      yaw=Math.atan2(ray.x,ray.z)
      pitch=clamp(-Math.asin(ray.y),-.96,.83)
    } else if (focus) composition(focus,focusTime,camera.aspect,goal)
    else follow(dt,hero,car,riding,draw)
    director.position.copy(goal.eye)
    director.lookAt(goal.aim)
    // A short, damped lens movement, entirely separate from the player's
    // chosen bearing. The field of view returns with the arm.
    if(pulse&&!camera.userData.reducedMotion) {
      director.rotateX(.022*pulse)
      director.rotateZ(-.009*pulse)
      goal.fov+=1.58*pulse
    }
    // A rising-front lens keeps the observer at the rail below the spire,
    // with just enough convergence for the nearest jambs to have height.
    // Compute the tilt in camera space. The foreground is still full 3D.
    const narrow=clamp((1.54-camera.aspect)/.96)
    const tilt=focus==='skyline'&&!tourView?(13.74+2.33*narrow)*PI/180:0
    if(tilt)director.rotateX(tilt)
    const blending = transition>0
    if(!walking||!blending||snap)leaving=false
    if(leaving&&transition===1)release.begin(goal.eye,director.quaternion,hero.position,yaw,carried)
    const alpha = leaving?release.advance(goal.eye,hero.position,dt):
      (snap||tourView||focus&&!blending||close&&!blending)?1:damp(blending?6.18:car?10.8:19+12*draw,dt)
    const previous = camera.position
    // Carry the lens sideways with a fast car. Without this the
    // damping trails a side view by almost two metres and the nose
    // of the car can leave the frame just as it makes contact.
    if(car && following===car && !tourView && !close && !snap) {
      const dx=car.position.x-lastCar.x,dz=car.position.z-lastCar.z
      if(dx*dx+dz*dz<6.25) {
        const a=cos(yaw),b=-sin(yaw)
        const drift=(a*dx+b*dz)*.821
        previous.x+=a*drift
        previous.z+=b*drift
      }
    }
    following=car&&!tourView&&!close?car:null
    if(car)lastCar.copy(car.position)
    // foot.follow already damps the orbit and validates the final eye.
    if(!leaving)previous.lerp(goal.eye,walking&&!blending?1:alpha)
    // The damped camera can graze a projecting plate even when the
    // undamped follow arm is clear. Ease just inside its near side
    // instead of lurching sideways to the far end of the boom.
    if(car && !focus && !tourView && !close && !riding && !snap && hero.position.y<14 &&
      !city.cameraClear(previous.x,previous.y,previous.z,.348,false,!!car)) {
      ray.subVectors(goal.aim,previous)
      const len=ray.length()
      if(len>1.14) {
        ray.multiplyScalar(1/len)
        const free=city.cameraClear(previous.x,previous.y,previous.z,.12,false,!!car)
        const run=min(1.16,len*.372)
        for(let d=.066;d<=run;d+=.066) {
          pos.copy(previous).addScaledVector(ray,d)
          if(city.cameraClear(pos.x,pos.y,pos.z,.348,false,!!car) && vehicleClear(pos)){
            let a=d-.066,b=d
            for(let j=0;j<6;j++){
              const m=(a+b)*.5
              pos.copy(previous).addScaledVector(ray,m)
              if(city.cameraClear(pos.x,pos.y,pos.z,.348,false,!!car))b=m
              else a=m
            }
            previous.addScaledVector(ray,free?min(8.172*dt,b*damp(17.5,dt)):b)
            break
          }
        }
      }
    }
    if(!focus&&!tourView&&!close&&(car||blending)&&
      (!city.cameraClear(previous.x,previous.y,previous.z,.118,false,!!car)||!vehicleClear(previous)))
      previous.copy(goal.eye)
    camera.quaternion.slerp(director.quaternion,walking&&!blending?1:alpha)
    fov=mix(fov,goal.fov,alpha)
    // Ease the field shift out with the same damping as the camera.
    // The view is normalized to one frame, independent of pixel ratio.
    rise=mix(rise,tilt,alpha)
    if(Math.abs(rise-tilt)<.00006)rise=tilt
    if(rise){
      const half=Math.tan(fov*PI/360)/(Math.cos(rise)**(1.16-.106*narrow))
      const top=Math.tan(rise)/(2*half)
      const changed=Math.abs(camera.fov-Math.atan(half)*360/PI)>.0005
      if(snap || changed || !camera.view?.enabled ||
        Math.abs(camera.view.offsetY-top)>.000004 ||
        camera.view.width!==camera.aspect){
        camera.fov=Math.atan(half)*360/PI
        camera.setViewOffset(camera.aspect,1,0,top,camera.aspect,1)
      }
    }else if(camera.view?.enabled){
      camera.fov=fov
      camera.clearViewOffset()
    }else if(Math.abs(camera.fov-fov)>.006 || snap){
      camera.fov=fov
      camera.updateProjectionMatrix()
    }
    transition=leaving?release.remaining:max(0,transition-dt*1.17)
    snap=false
    const d=camera.position.distanceToSquared(centre.copy(hero.position).addScaledVector(THREE.Object3D.DEFAULT_UP,1.48))
    const shoulderClear=walking&&!blending&&foot.exposed
    hero.active=!car && !close && !focus && (shoulderClear||d>(hero.active?.294:.379))
  }
  return {
    update,frame,cancel,look,zoom,reset,sampleExit,resumeWalk,leaveView,
    arrivalSpace(x,y,z,crowdClear){return focus||close?2.6:foot.arrivalSpace(x,y,z,yaw,pitch,crowdClear,camera.aspect)},
    get focus(){return focus},
    get yaw(){return yaw},
    get pitch(){return pitch-incline},
    get firstPerson(){return close},
    get carDistance(){return 3.2+length*1.11},
    toggle(cut=false) {
      cancel()
      preferredClose=close=!close
      transition=cut?0:.56
      snap=cut
      control=1.62
      if(!close)pitch=clamp(pitch,-1.17,1.09)
    },
    turn(direction,elevation=.135,instant=false) {
      const orbit=wasWalking&&!instant&&!close&&!focus
      yaw=direction
      if(!orbit)bearing=yaw
      level=true
      settling=false
      incline=0
      pitch=elevation
      control=.26
      frame(null,instant)
      if(orbit)transition=0
    }
  }
}
