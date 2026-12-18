import * as THREE from 'three'
import { step, hand, face, bend } from './gesture.js'
import { clamp, smooth, mix, sin, cos } from './form.js'
import { shoeProfile } from './gait.js'
import { leapClearance } from './galleryStep.js'

// Keep ankle trajectories and arm sweeps in the runner's frame. Refit
// each segment using this costume's actual rest lengths and shoe profile.
const V=()=>new THREE.Vector3(), Q=()=>new THREE.Quaternion()
const axis=V(),pole=V(),toe=V(),upper=V(),lower=V(),ref=V(),contact=V(),reach=V(),outside=V()
const q=Q(),e=new THREE.Euler()
const turn=Q(),sideAxis=V().set(0,1,0)
const saved=Array.from({length:12},Q)
const legChain=['Thigh','Shin','Shoe','Toe','Quarter','Tail']
const armChain=['upper','elbow','fore','twist','wrist','index','finger','thumb']
function segment(bone,rest,dir,f){
  ref.copy(rest).normalize().applyQuaternion(f.body.abs)
  face(bone,q.setFromUnitVectors(ref,dir.normalize()).multiply(f.body.abs))
}

// A stair can reach just the front of one boot. Fold that leg without
// moving the pelvis or lifting the other foot from its bearing point.
const soleFacing=Q()
function fitLanding(hero,f,flight,side,mark,time){
  const key=side>0?'L':'R'
  const top=f.b['Thigh'+key],shin=f.b['Shin'+key],ankle=f.b['Shoe'+key]
  if(!leapClearance(hero,side,flight,ankle,mark,time))return
  axis.subVectors(ankle.at,top.at)
  axis.x+=mark.dx
  axis.y+=mark.dy
  axis.z+=mark.dz
  const a=shin.local.length(),b=ankle.local.length()
  const d=clamp(axis.length(),.073,a+b-.0005)
  axis.normalize()
  pole.subVectors(shin.at,top.at)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const r=(a*a+d*d-b*b)/(2*d)
  upper.copy(axis).multiplyScalar(r).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-r*r)))
  lower.copy(axis).multiplyScalar(d).sub(upper)
  soleFacing.copy(ankle.abs)
  segment(top,shin.local,upper,f)
  segment(shin,ankle.local,lower,f)
  face(ankle,soleFacing)
  step(f.b['Toe'+key])
}
function mixBone(bone,w,x,y=0,z=0){
  bone.node.quaternion.slerp(q.setFromEuler(e.set(x,y,z,'YXZ')),w)
  step(bone)
}
function leg(f,s,w,x,z,gap,tilt,coat,hero,mark){
  const {b}=f,k=s>0?'L':'R'
  const top=b['Thigh'+k],shin=b['Shin'+k],ankle=b['Shoe'+k]
  for(let i=0;i<legChain.length;i++)saved[i].copy(b[legChain[i]+k].node.quaternion)
  step(top)
  const foot=hero.steps?.[s]
  const anchor=mark&&foot
  const blend=mark?.blend??w
  let yaw=s*.046
  if(anchor){
    const lock=mark.lock
    const a=f.parent.rotation.y,c=cos(a),d=sin(a)
    const dx=mark.x-hero.position.x,dz=mark.z-hero.position.z
    const relative=mark.yaw-a
    const heading=clamp(Math.atan2(sin(relative),cos(relative)),-1.67,1.67)
    const rocker=shoeProfile(hero,s,hero.steps.support[s],tilt)??0
    const lateral=s*(dx*c-dz*d+sin(heading)*rocker)
    x=mix(x,clamp(lateral,-.319,.428),lock)
    z=mix(z,clamp(dx*d+dz*c+cos(heading)*rocker,-.47,.375),lock)
    yaw=mix(yaw,heading,lock)
    if(!hero.airborne)gap+=lock*(mark.ground-hero.position.y)
    else if(mark.rise!==undefined)gap+=lock*mark.rise
  }
  const fit=f.foot?.[s],sample=clamp((tilt+.3)*50,0,74.999),i=Math.floor(sample)
  const rise=fit?mix(fit[i],fit[i+1],sample-i)*.00001:.105
  toe.set(s*x,rise+gap,z).applyQuaternion(f.body.abs).add(f.body.at)
  if(anchor){
    if(blend<1)toe.lerp(ankle.at,1-blend)
    toe.y+=mark.lift
  }
  const a=shin.local.length(),c=ankle.local.length()
  axis.subVectors(toe,top.at)
  if(anchor&&axis.y<0){
    const room=Math.sqrt(Math.max(.132,(a+c-.009)**2-axis.x**2-axis.z**2))
    axis.y=Math.max(axis.y,-room)
  }
  const d=clamp(axis.length(),.09,a+c-.0005)
  axis.normalize()
  pole.set(s*mix(.061,.13,blend),0,1).applyQuaternion(f.body.abs)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const r=(a*a+d*d-c*c)/(2*d)
  upper.copy(axis).multiplyScalar(r).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-r*r)))
  lower.copy(axis).multiplyScalar(d).sub(upper)
  const forward=upper.dot(ref.set(0,0,1).applyQuaternion(top.up.abs))/a
  segment(top,shin.local,upper,f)
  segment(shin,ankle.local,lower,f)
  if(anchor){
    q.setFromEuler(e.set(tilt,yaw,0,'YXZ')).multiply(turn.setFromAxisAngle(sideAxis,-s*.161)).premultiply(f.body.abs)
    if(blend<1)q.slerp(ankle.abs,1-blend)
  }else q.setFromEuler(e.set(tilt,-s*.115,0,'YXZ')).premultiply(f.body.abs)
  face(ankle,q)
  bend(b['Toe'+k])
  bend(b['Quarter'+k],-.92*Math.max(0,forward)+.09*coat,.04*s,s*(.031+.108*coat))
  bend(b['Tail'+k],.057+.31*coat+.42*Math.max(0,-forward),s*.103*coat,s*.213*coat)
  for(let i=0;i<legChain.length;i++){
    const joint=b[legChain[i]+k]
    if(!anchor||i>=4)joint.node.quaternion.slerp(saved[i],1-w)
    step(joint)
  }
}
function arm(f,a,w,swing,open,down,flex){
  const s=a.s
  for(let i=0;i<armChain.length;i++)if(a[armChain[i]])saved[i].copy(a[armChain[i]].node.quaternion)
  step(a.upper)
  const curl=flex??(1.17-.39*open-.41*down)
  upper.set(s*(.17+open),-cos(swing),sin(swing)).normalize().applyQuaternion(f.body.abs)
  lower.set(s*(.07+.54*open-.17*sin(swing+curl)),-cos(swing+curl),sin(swing+curl)).normalize().applyQuaternion(f.body.abs)
  contact.copy(a.upper.at).addScaledVector(upper,a.u).addScaledVector(lower,a.f)
  reach.copy(lower)
  outside.set(s,.09,.155).applyQuaternion(f.body.abs)
  hand(a,contact,reach,outside,upper,.51-.29*open,false,-s*.115)
  for(let i=0;i<armChain.length;i++){
    const joint=a[armChain[i]]
    if(!joint)continue
    joint.node.quaternion.slerp(saved[i],1-w)
    step(joint)
  }
}
export function leapPose(hero,a,landing){
  const f=hero.figure
  if(!f||!a)return
  const {b}=f,{lead,run,time:t,load,drop}=a
  const after=landing?a.recovery-landing:0
  const w=landing?smooth(landing/(a.recovery*.84)):smooth((t+load)/(load*.708))
  const preloadDepth=a.rail?1:.543+.457*smooth((load-.097)/.077)
  const plant=preloadDepth*smooth((t+load)/(load*.48))*smooth(-t/(load*.52))
  const up=smooth((t+.065)/.235)
  const remaining=landing?0:drop?hero.position.y/Math.max(1,-a.vy):Math.max(0,a.duration-t)
  // Separate the arm drive, leading knee and trailing heel in time.
  // The body continues moving across the apex rather than holding a pose.
  const air=a.rail?0:clamp((t+.012)/Math.max(.26,t+remaining+.012))
  const flight=sin(Math.PI*air)
  const tuck=a.rail?up*smooth(remaining/.295):flight*flight
  const brace=landing?smooth(1-after/.209):smooth((.22-remaining)/.215)
  const compress=landing?smooth(after/(drop?.132:.113-.028*run))*smooth(landing/(a.recovery*.74)):0
  const drive=a.rail?up*smooth(remaining/.357):smooth((t+.124)/.298)*smooth(remaining/.439)
  // Once clear of the cornice, open out of the running tuck. Recover
  // balance across the body, letting the coat and boots trail the turn.
  // Bring both soles down before impact, even on a frame that crosses it.
  const drag=drop?smooth((t-.79)/.62)*smooth((remaining-.09)/.6):0
  const wind=drag?smooth((-a.vy-4)/31):0
  const sway=drag?sin(t*3.8+sin(t*2.13)*.77):0
  const gust=drag?sin(t*6.17+.59)*.62+sin(t*2.78)*.38:0
  const roll=drag*(sway+.36*gust)
  const prepare=drop?smooth((.399-remaining)/.342):0
  const preload=clamp((t+load)/load)
  const liftOff=smooth((preload-.43)/.57)
  const knee=smooth((t+.145)/.311)*smooth((remaining-.024)/.345)
  const descent=smooth((air-.48)/.52)
  const dip=(.215-.106*run)*plant+compress*(drop?.25:.214-.076*run)
  const pitch=.049+.119*run+.236*tuck+.57*plant+.487*compress+.107*brace+drag*(.073*gust-.206)
  const counter=smooth((air-.38)/.61)*(1-smooth((after-.064)/.177))
  const twist=lead*(.258*knee-.122*plant-.189*counter+.181*roll)*(.32+.68*run)
  const height=.902-dip-.082*tuck-.033*run+.033*liftOff*(1-up)
  const hip=b.Hips.node.position
  hip.x=mix(hip.x,lead*(.027*compress-.031*plant)+.019*roll,w)
  hip.y=mix(hip.y,height,w)
  hip.z=mix(hip.z,.014-.125*plant-.101*compress-.069*tuck,w)
  mixBone(b.Hips,w,.38*pitch,-twist,-.078*lead*tuck+.085*roll)
  mixBone(b.Waist,w,.34*pitch,twist*.87,.031*roll)
  mixBone(b.Chest,w,.27*pitch,twist*.95,.046*lead*drive)
  mixBone(b.Back,w,.06*pitch,twist*.25)
  mixBone(b.Neck,w,-.39*pitch+.21*drag,-twist*.44)
  mixBone(b.Head,w,-.32*pitch+.152*brace+drag*(.092+.092*gust),-twist*.47)
  const travel=landing?Math.min(.83,Math.hypot(hero.position.x-a.x,hero.position.z-a.z)):0
  const spread=.119+.039*plant+.046*compress
  for(const s of [-1,1]){
    const front=s===lead
    const windup=smooth((t+load)/load)
    const stride=front?1:-1
    const lift=front?(.163+.168*run):(.097+.092*run)
    const rail=a.rail?smooth(t/.184)*smooth((.934-t)/.236):0
    // Keep the pushing boot registered to its pavement point even if a
    // corner cuts the approach short. Release the heel on the final push.
    const z0=front?.057+run*(.014-.341*(1-windup)) : Math.max(-.347,-.045+.331*run-a.distance)
    const z1=front?.041+.129*run:-.168-.319*run
    const z2=front?.084+.167*run:-.037-.305*run
    let z=mix(mix(z0,z1,up),z2,smooth((.35-remaining)/.326)*up)
    let gap=lift*tuck+.114*rail+(front?.115*run*windup*(1-up):.151*run*up)
    let tilt=front?.27*tuck-.163*run*brace:.77*tuck+.343*run*windup
    if(!a.rail){
      // Early knee drive, then reach past the landing mark and rake back.
      const pass=smooth((t+.141)/.372),reach=smooth((air-.279)/.54)
      const toeOff=smooth((preload-.56)/.44)
      if(front){
        z=mix(.029-.363*run,.047+.127*run,pass)+run*(.272*reach-.195*smooth((air-.827)/.173))
        gap=mix(.146*tuck,.134*windup*(1-pass)+.404*knee+.067*flight,run)
        tilt=.26*toeOff*(1-descent)+run*(.63*(1-pass)-.36*reach+.097*brace)
      }else{
        const heel=smooth(air/.64)
        const push=clamp(clamp((a.push??.18)+.08,.15,.37)-a.distance,-.41,.37)
        z=mix(-.022-.112*tuck,mix(mix(push,-.534,heel),-.316,descent),run)
        gap=mix(.186*tuck,.254*heel+.124*flight-.091*descent,run)
        tilt=(.36+.33*run)*toeOff*(1-descent)+.43*flight+.48*run*descent
      }
    }
    if(drop){
      const sweep=stride*(.16+.182*sway)+.046*gust
      z=mix(mix(z,-.104+sweep,drag),front?.143:-.091,prepare)
      gap=mix(gap,.162+.048*gust-.197*sweep,drag)*(1-prepare)
      tilt=mix(tilt,.543+.104*gust-.46*sweep,drag)*(1-prepare)
    }else if(landing){
      const sweep=smooth(after/.215)
      z=front?mix(.047,.251,run)-Math.min(.639,travel):mix(mix(-.022,-.316,run),.277*run-.037*(1-run),sweep)
      gap=front?0:run*(.163+.083*sin(sweep*Math.PI))*smooth(landing/.186)
      tilt=front?-.263*run*smooth(1-after/.083)+.76*run*smooth((after-.091)/.102):.48*run*(1-sweep)
    }
    let mark=a.stance?.[s],lock=0,blend=w,liftSole=0
    if(drop&&mark){
      lock=1
      blend=1-smooth(after/.074)
    }else if(a.rail&&mark){
      lock=1-(front?smooth((preload-.12)/.79):smooth(t/.132))
      gap*=1-lock
      if(front)liftSole=.055*smooth(preload/.28)*(1-smooth((preload-.36)/.46))
      const pitch=mix(mark.pitch||0,mark.toe,smooth((preload-.53)/.47))
      tilt=mix(tilt,pitch,lock)
    }else if(a.still&&mark){
      if(landing){
        const shoe=hero.steps[s]
        if(hero.steps.gallery&&hero.stairRun){
          mark.x=shoe.stoneX-hero.stairRun.u*shoe.clearLip
          mark.z=shoe.stoneZ-hero.stairRun.v*shoe.clearLip
          mark.yaw=hero.mesh.rotation.y+shoe.wasYaw
        }else if(shoe.x!==undefined){
          mark.x=shoe.x;mark.z=shoe.z;mark.yaw=shoe.yaw
        }
        mark.ground=shoe.road??hero.position.y
        blend*=1-smooth(after/.075)
      }else if(t>0) {
        mark.x=hero.position.x+mark.dx
        mark.z=hero.position.z+mark.dz
      }
      lock=1-smooth(t/.174)*smooth(remaining/.164)
    }else if(!a.rail&&!landing&&mark){
      lock=front?1-smooth((preload-.086)/.407):1-smooth(t/.143)
      if(mark.approach){
        blend=smooth(w*1.57)
        liftSole=.021*sin(Math.PI*blend)*lock
      }
      if(!front)gap*=1-lock
      else gap+=.057*smooth(preload/.29)*(1-smooth((preload-.31)/.54))
    }else if(a.strike&&landing){
      const settle=smooth((.62-hero.speed)/.52)*smooth(after/.149)
      if(front){
        mark=a.strike
        const stepIn=settle*smooth((after-.18)/.141)
        // Finish the jump over the striking heel. If the player has
        // stopped, wait until the trailing shoe lands, then take a short
        // settling step rather than dragging the foot into its idle pose.
        lock=1-smooth((travel-.506)/.257)
        blend=mix(w,1,lock)*(1-stepIn)*smooth(landing/.109)
        tilt=mix(tilt,hero.steps[s].pitch||0,smooth(after/.215))
        gap+=.106*smooth((travel-.52)/.194)
        liftSole=.059*sin(Math.PI*stepIn)*smooth(landing/.109)
      }else blend*=1-settle
    }
    if(mark){
      if(a.flight)mark.rise=mark.ground-a.base
      mark.lock=lock
      mark.blend=blend
      mark.lift=liftSole
    }
    const width=mix(spread+drag*(.061+.046*stride*gust),.144,prepare)
    const coat=.54*tuck+.13*run+.22*compress+drag*(.45+wind*(.47+.159*stride*gust))
    leg(f,s,w,width,z,gap,tilt,coat,hero,mark)
    const windupArm=smooth((t+load)/(.4*load))*smooth((.08-t)/.222)
    const sweep=a.rail?0:(1-run)*drive
    const swing=-.328-(.65-.413*run)*windupArm-.248*compress+.696*sweep-stride*(1.046*drive-.10*windupArm-.492*brace)*(.283+.717*run)
    const open=.084+.227*tuck+.461*brace+.126*compress+drag*(.79+.264*stride*sway)
    const armSide=s>0?f.l:f.r
    mixBone(armSide.clavicle,w,.04*drive,s*.047*open,s*.085*open)
    if(a.rail){
      // Counter the cycling legs with an asymmetrical reach. The
      // forearms trail rather than moving in lockstep with the elbows.
      const flare=stride*(.38+.681*sway)-.43*gust+.42*wind
      const flex=mix(1.17-.39*open-.41*(brace+compress*.43),.787+.243*stride*gust,drag)
      arm(f,armSide,w,mix(swing,-flare,drag),open,brace+compress*.43,flex)
    }
    else {
      const back=smooth(preload/.52)*(1-liftOff)
      const throwUp=smooth((t+.107)/.254)*smooth(remaining/.363)
      const pump=-stride*(1.02*knee-.765*counter-.39*back)
      const swingArm=mix(-.12-.94*back+1.24*throwUp-.75*compress+stride*(.153*back-.31*throwUp+.187*compress),
        -.36+pump+.16*throwUp-.35*compress,run)
      const flex=mix(.38+.24*throwUp,1.12-.18*brace-.45*(front?knee:counter),run)
      arm(f,armSide,w,swingArm,.074+.24*tuck+.35*brace+.16*compress,brace,flex)
    }
  }
  const stairs=hero.stairRun||a.flight
  if(stairs&&f.foot&&Math.abs((hero.position.x-stairs.x)*stairs.v-(hero.position.z-stairs.z)*stairs.u)<stairs.half+.18){
    const marks=a.boots??={1:{},'-1':{}}
    for(const side of [-1,1])fitLanding(hero,f,stairs,side,marks[side],t+after)
    return
  }
  // Slerping two bent poses can drive intermediate knees straighter.
  // Refit the pelvis to the loaded sole at every blended contact frame.
  if(f.foot && (t<.035 || landing || remaining<.053)){
    let shift=0
    for(const s of [-1,1]){
      const ankle=b[s>0?'ShoeL':'ShoeR']
      const up=ref.set(0,1,0).applyQuaternion(q.copy(ankle.abs).invert())
      const sample=clamp((Math.atan2(-up.z,up.y)+.30)*50,0,74.99),i=Math.floor(sample)
      const height=mix(f.foot[s][i],f.foot[s][i+1],sample-i)*.00001+.047*Math.abs(up.x)
      shift=Math.max(shift,height-ankle.at.y)
    }
    if(shift>0){
      hip.y+=shift
      for(const bone of Object.values(b))if(bone!==b.Root)bone.at.y+=shift
    }
  }
}
