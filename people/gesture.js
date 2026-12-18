import * as THREE from 'three'
import { wind,crank } from '../city/chime.js'
import { onClock } from './winding.js'
import { dialogue,rest as idleMotion,travel,weight } from './motion.js'

const { PI, abs, min, max, sin, cos, sqrt }=Math
const v=(x,y,z)=>new THREE.Vector3(x,y,z),q=()=>new THREE.Quaternion()
const X=v(1,0,0), Y=v(0,1,0), Z=v(0,0,1)
const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
function curve(x) { x=clamp(x); return x*x*(3-2*x) }
function arc(t,start,end,attack=.75,release=attack) {
  return curve((t-start)/attack)*curve((end-t)/release)
}

const col1=v(),col2=v(),col3=v(),temp=q(),axes=new THREE.Matrix4()
function frame(out,axis,normal) {
  col1.copy(axis).normalize()
  col2.copy(normal).addScaledVector(col1,-col1.dot(normal)).normalize()
  col3.crossVectors(col1,col2)
  axes.makeBasis(col1,col2,col3)
  return out.setFromRotationMatrix(axes)
}

const orient=new THREE.Euler(), torsoShift=v()
function bend(b,x=0,y=0,z=0,order='YXZ') {
  b.node.quaternion.setFromEuler(orient.set(x,y,z,order))
  step(b)
}
function step(b) {
  b.abs.multiplyQuaternions(b.up.abs,b.node.quaternion)
  b.at.copy(b.node.position).applyQuaternion(b.up.abs).add(b.up.at)
}
function face(b,rot) {
  b.node.quaternion.copy(b.up.abs).invert().multiply(rot)
  step(b)
}
function point(b,rest,out) {
  return out.copy(rest).sub(b.rest).applyQuaternion(b.abs).add(b.at)
}
function move(b,delta) {
  b.node.position.copy(b.local).add(delta.applyQuaternion(temp.copy(b.up.abs).invert()))
  step(b)
}

const liftAxis=v(), ik=v(), upperAxis=v(), foreAxis=v(), target=v()
const wristRot=q(), capRot=q(), foreRot=q(), rolled=q(), jointRot=q(), wristAxis=q()
const elbowMark=v(), pole=v(), guide=v(), palmPoint=v(), axisRoll=q()

// The cuff follows the radius while the elbow keeps its volume through a
// deep bend. The target and dorsal normal describe a grip independently.
function hand(a,end,aim,back,lead,flex=.2,knuckle=false,raise=0,support=0) {
  const {s,upper,elbow,fore,twist,wrist,index,finger,thumb}=a
  step(upper)
  frame(wristRot,aim,back).multiply(a.inversePalm)
  target.copy(end)
  if(knuckle)target.sub(palmPoint.copy(index.local).applyQuaternion(wristRot))
  ik.subVectors(target,upper.at)
  const uncut=max(.01,ik.length())
  ik.multiplyScalar(1/uncut)
  const d=clamp(uncut,abs(a.u-a.f)+.00001,a.u+a.f-.00001)
  const along=(a.u*a.u-a.f*a.f+d*d)/(2*d)
  const drop=sqrt(max(0,a.u*a.u-along*along))
  pole.copy(lead).addScaledVector(ik,-ik.dot(lead)).normalize()
  if(support && drop>.0001) {
    const horizontal=guide.crossVectors(Y,ik).normalize()
    const rise=liftAxis.crossVectors(ik,horizontal).normalize()
    const project=clamp((support-upper.at.y-ik.y*along)/(drop*max(.001,rise.y)),-1,1)
    const other=horizontal.dot(pole)<0?-1:1
    pole.copy(rise).multiplyScalar(project).addScaledVector(horizontal,other*sqrt(1-project*project))
  }
  elbowMark.copy(ik).multiplyScalar(along).addScaledVector(pole,drop)
  upperAxis.copy(elbowMark).normalize()
  foreAxis.copy(ik).multiplyScalar(d).sub(elbowMark).normalize()
  // Swing around the shoulder and rotate only part of the axial departure.
  // Road and dance grips can then cross the chest without flipping the cuff.
  guide.copy(a.stem).applyQuaternion(upper.up.abs)
  capRot.setFromUnitVectors(guide,upperAxis).multiply(upper.up.abs)
  if(raise)capRot.premultiply(axisRoll.setFromAxisAngle(upperAxis,raise))
  face(upper,capRot)
  foreRot.setFromUnitVectors(upperAxis,foreAxis).multiply(capRot)
  guide.copy(a.forearm).applyQuaternion(foreRot)
  foreRot.premultiply(axisRoll.setFromUnitVectors(guide,foreAxis))
  wristAxis.copy(foreRot).invert().multiply(wristRot)
  const k=wristAxis.x*a.forearm.x+wristAxis.y*a.forearm.y+wristAxis.z*a.forearm.z
  const sign=wristAxis.w<0?-1:1
  rolled.set(a.forearm.x*k*sign,a.forearm.y*k*sign,a.forearm.z*k*sign,wristAxis.w*sign).normalize()
  face(fore,foreRot.multiply(axisRoll.identity().slerp(rolled,.16)))
  face(elbow,jointRot.copy(capRot).slerp(foreRot,.50))
  twist.node.quaternion.identity().slerp(rolled,.67)
  step(twist)
  face(wrist,wristRot)
  index.node.quaternion.setFromAxisAngle(a.curlAxis,flex)
  step(index)
  finger.node.quaternion.setFromAxisAngle(a.curlAxis,flex*.79)
  step(finger)
  if(thumb)bend(thumb,flex*.32,-s*flex*.34,0)
  a.miss=max(0,uncut-d)
}

export function rigFigure(parent,bones,details) {
  const b={},body={at:v(),abs:q()}
  for(const node of bones) {
    const up=b[node.parent?.name]||body
    const local=node.position.clone()
    b[node.name]={node,local,up,at:v(),abs:q(),rest:local.clone().add(up.rest||body.at)}
  }
  const feature={}
  for(const [name,x]of Object.entries(details))if(Array.isArray(x)&&x.length===3)feature[name]=v(...x)
  function arm(s) {
    const k=s<0?'R':'L'
    const [clavicle,upper,elbow,fore,twist,wrist,index,finger,thumb]=
      ['Clavicle','Upper','Elbow','Fore','Twist','Hand','Knuckle','Finger','Thumb'].map(n=>b[n+k])
    const stem=fore.local.clone().normalize()
    const forearm=wrist.rest.clone().sub(fore.rest)
    const palm=index.local.clone().normalize()
    const dorsal=feature.back?.clone()||v(1,.13,.24)
    dorsal.x*=s
    const inversePalm=frame(q(),palm,dorsal).invert()
    const curlAxis=v().crossVectors(dorsal,palm).normalize()
    return {s,clavicle,upper,elbow,fore,twist,wrist,index,finger,thumb,stem,u:fore.local.length(),
      f:forearm.length(),forearm:forearm.normalize(),inversePalm,curlAxis,miss:0}
  }
  const figure={parent,b,feature,body,r:arm(-1),l:arm(1)}
  if(details.rows)figure.fabric=details
  if(details.heelL)figure.foot={1:details.heelL,'-1':details.heelR}
  return figure
}

const restAim=v(),dorsal=v(),bendAxis=v(),contact=v(),chin=v(),lip=v(),finger=v()
function approach(f,dx,dy,dz) {
  const {parent,b,body}=f
  body.at.set(parent.position.x,0,parent.position.z)
  body.abs.copy(parent.quaternion)
  bend(b.Root)
  move(b.Root,torsoShift.set(dx,dy,dz))
}
function leg(f,s,hip,knee,turn,slide) {
  const k=s<0?'R':'L',b=f.b
  bend(b['Thigh'+k],hip,turn,slide)
  bend(b['Shin'+k],knee)
  bend(b['Shoe'+k],-hip-knee,0,-slide)
  bend(b['Toe'+k])
}

// A private conversation on the corner of the marble. The supporting palms
// stay put as the rib cage moves, and the answering look starts at the neck.
function rouge(f,t) {
  const {b,r,l,feature:m}=f
  const phase=t%16.84
  const response=dialogue(false,t)
  const weight=arc(phase,3.82,13.12,2.63,2.99)
  const look=arc(phase,4.79,8.04,1.26,1.43)
  const listen=arc(phase,9.37,13.83,1.61,1.91)
  const breath=sin(t*1.57+.21)+.28*sin(t*2.81-.43)
  const nod=arc(phase,10.97,11.81,.42,.42)+.51*arc(phase,11.89,12.62,.38,.35)
  const close=arc(phase,1.91,3.78,.84,.73)
  const speak=close+arc(phase,8.09,10.28,.48,.67)
  // A quiet beat of the wrist on the second phrase. The fingers open
  // after the hand rises and settle before her weight comes back on it.
  const beat=arc(phase,8.27,9.74,.46,.68)
  const release=arc(phase,8.42,9.64,.37,.52)
  approach(f,0,.039,0)
  bend(b.Hips,.012+.008*weight,.116-.045*weight,.064+.026*weight+.053*response[6])
  bend(b.Drape,-.012-.008*weight,.016,-.044-.031*weight)
  b.Hem.node.position.y=b.Hem.local.y-.039
  bend(b.Hem,.005,.011*sin(t*1.24),-.024)
  bend(b.Waist,.031+.019*listen,-.073-.057*listen,-.038+.015*weight)
  bend(b.Chest,.009+.009*breath,-.075+.059*look,-.014+.009*breath+.22*response[5])
  bend(b.Back,-.004-.006*breath,-.004+.025*look+.253*response[4],.012-.008*listen)
  bend(b.Neck,.052+.037*nod+.024*look,-.316+.131*look-.038*listen,.021)
  bend(b.Head,.083+.054*nod+.172*look-.038*listen+.014*sin(2.4*t)+.517*response[0],
    -.429+.238*look-.053*listen+.025*sin(1.19*t)+.37*response[1],.051+.037*listen-.043*look+.46*response[2])
  bend(r.clavicle,-.036,-.113-.045*beat,.018-.034*beat)
  bend(l.clavicle,-.012,.037,-.02)
  const lean=.007*weight
  // In the bar frame +Z is behind her right shoulder. Keep the
  // elbow outside the ribs and turn the fingers along the forearm
  // so the palm can stay flat as she shifts her weight.
  hand(r,contact.set(8.069+lean-.025*beat,1.119+.092*beat,3.248+.006*close+.048*release),
    restAim.set(1,-.157-.014*close+.137*release,-1.09+.057*close+.21*beat),
    dorsal.set(.018+.21*beat,1,.039+.24*beat),bendAxis.set(.184,-1,.788),
    .071+.034*close+.28*beat-.22*release,true,-.043+.09*beat)
  // The bag is deliberately clear of the skirt and lags a change of weight.
  const lag=.017*sin(t*1.19-.52)+.042*weight
  hand(l,contact.set(7.421-.019*weight,1.011+.019*weight,3.455+lag),
    restAim.set(.066,-1,.007),dorsal.set(-.948,-.024,-.125),
    bendAxis.set(-.12,-.156,1),1.12,false,-.18)
  if(f.bag) {
    f.bag.position.copy(l.index.at).addScaledVector(restAim,.018)
    f.bag.position.y+=f.parent.position.y
    f.bag.position.x+=.026
    f.bag.rotation.set(.049*sin(t*1.69),-.976-lag*2,.063*sin(t*1.33))
  }
  f.speech=speak
  point(b.Head,m.mouth,lip)
}

function blonde(f,t) {
  const {b,r,l,feature:m}=f
  const phase=t%16.84
  const response=dialogue(true,t)
  const answer=arc(phase,4.04,7.72,1.34,1.49)
  const turn=arc(phase,10.31,13.87,.89,1.26)
  const inhale=.009*sin(t*1.37-.41)+.0038*cos(1.74*t)
  const tilt=arc(phase,12.62,15.31,1.18,.93)
  const nod=arc(phase,3.937,5.02,.54,.5)+.43*arc(phase,5.09,5.88,.36,.42)
  approach(f,-.147,.001,.018)
  bend(b.Hips,.085,-.036,-.022)
  bend(b.Drape,-.081,.051,.019)
  bend(b.Hem,-.007,.015*sin(t*.932),.005)
  bend(b.Waist,.365+.023*turn-.018*answer,-.051,.041)
  bend(b.Chest,.118+inhale-.015*answer,.057-.055*tilt,-.021+.027*response[5])
  bend(b.Back,.062+inhale-.013*answer,.013-.037*tilt+.055*response[4],.01)
  bend(b.Neck,-.275+.04*nod+.093*turn,-.046-.061*tilt,.027)
  bend(b.Head,-.448+.298*response[0]+.089*nod+.035*tilt+.016*sin(t*.918),
    -.064-.081*turn+.072*tilt+.028*sin(t*1.171)+.203*response[1],-.049-.067*turn+.218*response[2])
  bend(r.clavicle,.048,.437,.041)
  bend(l.clavicle,.068,-.241,.003)
  const trace=.013*answer+.011*arc(phase,5.53,6.89,.61,.74)
  hand(r,contact.set(8.182-trace,1.129,3.463-.012*answer),
    restAim.set(-1,-.057,-.183),dorsal.set(-.16,1,-.17),
    bendAxis.set(.32,-1,-.46),.051+.014*nod,true,-.127,1.137)
  // The heel of the left hand supports the jaw, with a finger above the lip.
  const away=.047*answer+.056*turn
  point(b.Head,m.chin,chin)
  point(b.Head,m.mouth,lip)
  hand(l,contact.copy(chin).add(finger.set(-.031-away,-.036-.032*answer,.076+.011*turn)),
    restAim.set(.088-.257*answer-.234*turn,.873,-.458+.084*answer),dorsal.set(-.57,.062,.797),
    bendAxis.set(.086,-1,.046),.494-.351*turn,true,.125,1.139)
  f.speech=answer+.59*turn
}

const crook=v(),horn=v(),rotation=q()
function solo(f,t,score) {
  const {b,r,l,feature:m}=f
  const pulse=(score?.beat??t*76/60)*PI*2
  const breath=score?.breath??.54+.26*sin(.25*pulse)+.163*cos(.54*pulse)
  const turn=sin(.126*pulse+.59)
  const swell=.5+.5*sin(.25*pulse)
  const accent=.51*sin(.5*pulse-.43)+.25*sin(pulse*.25-.8)+.24*sin(pulse+.8)
  approach(f,.053,-.011,.022)
  bend(b.Hips,-.049,-.087+.042*turn,.018*turn)
  bend(b.Waist,-.117+.018*accent,-.151+.021*turn,.008*accent)
  bend(b.Chest,.031-.052*breath+.023*turn,-.076+.014*accent,-.027*turn)
  bend(b.Back,.019+.022*accent,.031+.016*swell,.004*turn)
  bend(b.Neck,.11+.016*swell,.121,.028*turn)
  bend(b.Head,.456+.028*accent-.032*breath,.135+.024*accent,-.021+.022*turn)
  leg(f,-1,-.186,.423,.076,-.049)
  leg(f,1,-.044,.138,-.095,.024)
  bend(l.clavicle,.03,.031,-.062)
  bend(r.clavicle,.033,-.116,.048)
  point(b.Head,m.mouth,crook)
  const mount=f.horn
  rotation.setFromEuler(orient.set(.038-.05*breath-.034*turn+.023*accent,1.426+(f.parent.userData.hornOffset??0)+.054*turn,.045*turn,'YXZ'))
  if(mount) {
    mount.position.copy(crook).sub(horn.set(0,1.5827,.135).applyQuaternion(rotation))
    mount.position.y+=f.parent.position.y
    mount.quaternion.copy(rotation)
  }
  function key(a,side,z,y,lift) {
    contact.set(side*.043,y-1.5827,z-.135).applyQuaternion(rotation).add(crook)
    restAim.set(-side*.392,-.071,1).applyQuaternion(rotation)
    dorsal.set(side,.118,.386).applyQuaternion(rotation)
    bendAxis.set(side*.66,-1,-.154).applyQuaternion(rotation)
    hand(a,contact,restAim,dorsal,bendAxis,lift,true,.061*side)
  }
  key(l,1,.351,1.37,.714+.091*accent)
  key(r,-1,.301,1.118,.706-.072*accent)
}


const upperRay=v(),foreRay=v(),sole=v(),rest=v(),court=q(),bow=q()
const legAxis=v(),legSide=v(),legPole=v(),thigh=v(),shin=v(),shoe=q()
const armAim=v(),slide=v(),strideUp=v()

function pocket(f,a,height,wide,deep,elbow) {
  const s=a.s
  point(f.b.Hips,contact.set(s*wide,height,deep),contact)
  const direction=restAim.set(-s*.52,-1,.47).applyQuaternion(f.b.Hips.abs)
  hand(a,contact,direction,dorsal.set(s,.04,.56).applyQuaternion(f.b.Hips.abs),
    bendAxis.set(s*.74,-.45,-elbow).applyQuaternion(f.b.Hips.abs),.22,false,.095*s)
}

function lookOut(f,time,smoker) {
  const {b,r,l}=f
  const movement=idleMotion(time)
  const ease=sin(time*.879)
  // Track a passing light, then glance back to the room. Let the eyes
  // lead the shoulders on the turn and the shoulders unwind last.
  const phase=time%23.61
  const glance=smoker?0:arc(phase,11.23,15.62,.81,1.17)
  const follow=smoker?0:arc(phase,11.47,16.09,1.17,1.46)
  const scan=smoker?0:arc(phase,2.03,8.69,3.84,1.77)
  approach(f,0,-.009,0)
  bend(b.Hips,-.034,.115,.038+.014*ease+.069*movement[6])
  bend(b.Waist,.026,-.082,-.078-.009*ease)
  bend(b.Chest,-.047+.123*movement[3],-.113+.192*movement[4],-.064+.107*movement[5])
  bend(b.Back,-.009+.034*follow,-.024+.034*ease-.224*follow,-.048+.021*follow)
  const puff=smoker?curve((sin(.437*time-1.96)-.36)*1.59):0
  bend(b.Neck,-.049-.037*puff+.069*glance,.153-.338*glance,.042-.03*scan)
  bend(b.Head,-.211+.134*puff+.33*movement[0]+.228*glance+.097*scan,
    (smoker?-.178:.244)+.048*sin(time*.48)+.462*movement[1]-.65*glance+.308*scan,
    .107+.281*movement[2]-.088*glance)
  if(b.TailR) {
    bend(b.TailL,.028+.026*sin(.91*time+.58),.004,-.009)
    bend(b.TailR,.047+.023*sin(.91*time),-.011,.014)
  }
  leg(f,1,-.104,.086,.067,.084)
  leg(f,-1,.051,.059,-.073,.021)
  bend(l.clavicle,.031,-.024,.011)
  bend(r.clavicle,-.033,.057,.018)
  pocket(f,l,.937,.169,.106,.418)
  if(!smoker)pocket(f,r,.992,.163,.071,.523)
  else {
    point(b.Head,chin.set(.003,1.618,.08521),lip)
    bow.copy(f.body.abs).multiply(court.setFromEuler(orient.set(.049+.41*puff,-.793+.55*puff,0)))
    upperRay.copy(Z).applyQuaternion(bow)
    restAim.set(.247,.91-.322*puff,-.247+.754*puff).normalize().applyQuaternion(f.body.abs)
    // The grip lies 32 mm below the paper end. Keep the filter near the
    // measured lip until the answering glance has taken him off the rail.
    contact.copy(lip).addScaledVector(upperRay,.045).addScaledVector(restAim,-.023)
    contact.lerp(finger.set(-.228,-.334,.148).applyQuaternion(f.body.abs).add(lip),puff)
    dorsal.set(-.941,.13,.097).applyQuaternion(f.body.abs)
    bendAxis.set(-.766,-.63,.296).applyQuaternion(f.body.abs)
    hand(r,contact,restAim,dorsal,bendAxis,.495-.041*puff,true,.241)
    if(f.cigarette){
      const stick=f.cigarette
      stick.position.copy(r.index.at).addScaledVector(restAim,.023).addScaledVector(upperRay,-.032)
      stick.position.y+=f.parent.position.y
      stick.quaternion.copy(bow)
      f.ember.set(0,0,.086).applyQuaternion(stick.quaternion).add(stick.position)
    }
  }
}

const cuff=q(),reachArm=q(),grip=q(),reachAxis=v(),reachNormal=v()
function runningArm(f,a,movement,sprint,gait,tip,soft,phase,bank,surge,spread) {
  const {s}=a
  const start=s>0?11:24
  upperRay.fromArray(movement,start).normalize()
  foreRay.fromArray(movement,start+3).normalize()
  // Let the arm travel from the shoulder, then open the elbow behind
  // the torso. The cuff clears the ribs on the way back and folds
  // across the lapel as the opposite heel pushes off.
  const cycle=(phase+(s<0?.5:0))*2*PI
  // The upper arm reverses before the cuff. Keep the captured take's
  // unequal arcs on the left and right, especially through the backswing.
  const drive=-cos(cycle+.41),flex=sin(cycle+.18)
  const humerus=-.268+.686*drive+.31*(upperRay.z+.28)-.36*surge
  const wrist=humerus+1.53+.208*drive-.154*flex-.209*foreRay.y
  const away=s*(.241-.071*drive)+.31*upperRay.x-.37*bank
  upperRay.x=.47*upperRay.x+s*.133-.35*bank
  upperRay.z=.99*upperRay.z-.052-.22*surge+.103*drive
  foreRay.x=.52*foreRay.x-.033*s
  foreRay.z=.89*foreRay.z-.34*surge+.085*drive-.078*flex
  upperRay.normalize().lerp(rest.set(away,-cos(humerus),sin(humerus)).normalize(),sprint)
  foreRay.normalize().lerp(rest.set(-s*(.217+.193*drive)+.32*foreRay.x,-cos(wrist),sin(wrist)).normalize(),sprint)
  upperRay.x+=s*spread
  foreRay.x+=s*spread*.69
  upperRay.normalize().applyQuaternion(f.body.abs)
  foreRay.normalize().applyQuaternion(f.body.abs)
  step(a.upper)
  contact.copy(a.upper.at).addScaledVector(upperRay,a.u).addScaledVector(foreRay,a.f)
  armAim.copy(foreRay)
  if(sprint>0)armAim.addScaledVector(rest.set(-s*.135,.166,.146).applyQuaternion(f.body.abs),sprint).normalize()
  slide.set(s,.007-(.119+.075*drive)*sprint,.138+.112*sprint-.067*gait*flex).applyQuaternion(f.body.abs)
  bendAxis.copy(upperRay)
  const idle=1-gait
  if(idle>.001) {
    // The left hand hangs with the cuff, the right folds across the coat.
    // Variations in span and height come from the same take as the gaze.
    const k=s>0?8:11
    const x=s*(s>0?.237:.214)+soft[k]*.116
    const y=(s>0?.945:.966)+soft[k+1]*.142
    const z=(s>0?.015:.127)+soft[k+2]*.173
    point(f.b.Hips,rest.set(x,y,z),rest)
    contact.lerp(rest,idle)
    armAim.lerp(rest.set(s>0?.04:.165,-1,s>0?.138:.341).applyQuaternion(f.b.Hips.abs),idle)
    slide.lerp(rest.set(s,.041,s>0?.163:.364).applyQuaternion(f.b.Hips.abs),idle)
    bendAxis.lerp(rest.set(s*.37,-.36,-.783).applyQuaternion(f.b.Hips.abs),idle)
  }
  const pass=tip>0?sin(PI*tip):0
  if(tip>0 && s<0) {
    // Pinch the measured edge between thumb and forefinger. The wrist
    // travels out around the lapel before the fingers turn in to the hat.
    const rim=f.feature.brim||rest.set(-.099,1.718,.132)
    rest.set(rim.x-.10665,rim.y-.0804,rim.z+.05026)
    point(f.b.Head,rest,rest)
    contact.lerp(rest,tip)
    contact.addScaledVector(rest.set(-.035,0,.193).applyQuaternion(f.body.abs),pass)
    frame(cuff,armAim,slide)
    frame(reachArm,reachAxis.set(.162,.423,.902),reachNormal.set(-.91,.344,.126))
      .premultiply(f.body.abs)
    frame(grip,reachAxis.set(.4654,.7578,-.4572),reachNormal.set(-.8784,.4587,-.1339))
      .premultiply(f.b.Head.abs)
    cuff.slerp(reachArm,tip).slerp(reachArm.slerp(grip,tip),tip)
    armAim.copy(X).applyQuaternion(cuff)
    slide.copy(Y).applyQuaternion(cuff)
    bendAxis.lerp(rest.set(-.791,-.886,.128).applyQuaternion(f.body.abs),tip)
  }
  const curl=.239+.015*idle+(.79+.054*drive)*sprint
  hand(a,contact,armAim,slide,bendAxis,curl+(.402-curl)*tip,false,s*(.087-.22*sprint))
  if(tip>0 && a.thumb)bend(a.thumb,.32*curl+(.185-.32*curl)*tip,.34*curl+(.038-.34*curl)*tip)
}

// Keep the foot and its contact patch from the ground solver. The recorded
// thigh and calf provide the swing path and pole between those contacts.
function soleRise(f,actor,s) {
  if(!f.foot)return .005
  const {rotation:r}=actor.steps[s]
  const pitch=2*Math.atan2(r.x,r.w)
  const sample=clamp((pitch+.30)*100,0,149.99)
  const a=Math.floor(sample),u=sample-a,b=a>>1,v=.5*(sample-2*b)
  const old=actor.steps.support[s].lift,fit=f.foot[s]
  return ((1-v)*fit[b]+v*fit[b+1])*.00001+.00038-(1-u)*old[a]-u*old[a+1]
}
function runningLeg(f,s,stepData,track,gait,sprint,cycle,correction,pace,dt) {
  const k=s>0?'L':'R', i=s>0?17:30
  const upper=f.b['Thigh'+k],lower=f.b['Shin'+k],ankle=f.b['Shoe'+k],toe=f.b['Toe'+k]
  step(upper)
  const offset=cycle+(s>0?0:.5),phase=offset-Math.floor(offset)
  const planted=.554-.231*sprint
  const free=clamp((phase-planted)/(1-planted))
  const motion=stepData.pitch===undefined?gait*sin(PI*free)**2:0
  const a=lower.local.length(),b=ankle.local.length()
  thigh.fromArray(track,i).normalize();shin.fromArray(track,i+3).normalize()
  legPole.set(.068*s+.91*thigh.x,0,1).applyQuaternion(f.body.abs)
  sole.copy(stepData.end)
  const z=a*thigh.z+b*shin.z
  sole.z+=(z-sole.z)*.51*motion
  sole.x+=(s*.1+a*thigh.x+b*shin.x-sole.x)*.59*motion
  sole.y+=max(0,.734+a*thigh.y+b*shin.y-sole.y)*motion*.39
  sole.y+=correction
  sole.applyQuaternion(f.body.abs).add(f.body.at)
  legAxis.subVectors(sole,upper.at)
  const d=clamp(legAxis.length(),.051,a+b-.00001)
  legAxis.normalize()
  const guard=pace?.guard||0
  legSide.set((.061+.17*guard)*s+.079*(pace?.across||0),0,1).applyQuaternion(f.body.abs)
  legSide.addScaledVector(legAxis,-legAxis.dot(legSide)).normalize()
  legPole.addScaledVector(legAxis,-legAxis.dot(legPole)).normalize()
  legPole.lerp(legSide,1-.37*motion).normalize()
  const mid=(a*a+d*d-b*b)/(2*d)
  thigh.copy(legAxis).multiplyScalar(mid).addScaledVector(legPole,sqrt(max(0,a*a-mid*mid)))
  shin.copy(legAxis).multiplyScalar(d).sub(thigh).normalize()
  thigh.normalize()
  function pivot(bone,axis,line) {
    strideUp.copy(axis).normalize().applyQuaternion(f.body.abs)
    court.setFromUnitVectors(strideUp,line).multiply(f.body.abs)
    face(bone,court)
  }
  pivot(upper,lower.local,thigh)
  pivot(lower,ankle.local,shin)
  shoe.multiplyQuaternions(f.body.abs,stepData.rotation)
  if(f.foot)shoe.multiply(axisRoll.setFromAxisAngle(Y,-s*.161))
  face(ankle,shoe)
  bend(toe)
  if(f.foot) {
    // The overcoat follows the opening of the thighs. Each lapped front
    // rides forward over a rising knee and settles behind it on the way back.
    const arc=Math.atan2(-thigh.dot(strideUp.copy(Z).applyQuaternion(upper.up.abs)),-thigh.y)
    const lead=max(0,-arc),trail=max(0,arc)
    const quarter=f.b['Quarter'+k],tail=f.b['Tail'+k]
    // The long panels trail the hips. The hem catches the departing
    // thigh, swings on through a stop and closes after the front lap.
    const bank=pace?.bank||0
    const drag=.017+.031*gait+.173*sprint+.504*(pace?.surge||0)
    const ripple=sin(phase*6.283-.81)*(.019+.06*sprint)*gait
    const target=.68*trail-.16*lead+drag+.024+ripple
    // Under-damped wool swings beyond the leg on a stop. Integrate
    // analytically so a missed frame doesn't kick either panel.
    const delta=(stepData.drape??target)-target
    const speed=stepData.drapeSpeed||0
    const t=dt>0&&dt<.15?dt:1,decay=Math.exp(-10*t)
    const wave=sin(14*t)/14,hold=cos(14*t)
    stepData.drapeSpeed=decay*(speed*hold-(296*delta+10*speed)*wave)
    const fold=stepData.drape=target+decay*(delta*hold+(speed+10*delta)*wave)
    const lift=max(.531*trail,fold)
    const opening=guard*max(0,s*stepData.end.x-.091)
    bend(quarter,-.948*lead+.38*trail+.74*drag+ripple,s*(.028*lead-.012*trail),s*(.009+.037*lead+.87*opening)-.18*bank)
    bend(tail,lift,s*(.044*trail+.056*sprint)-.33*bank,s*(.021+.089*sprint+.042*trail+.64*opening+.15*lift)-.57*bank)
  }
}

function verticalFit(f,actor) {
  if(!actor.steps)return
  // A boot stays on the measured floor as the turn shortens a stride.
  // Lower the pelvis just enough to reach the farther toe.
  let shift=0
  for(const s of [-1,1]) {
    const k=s>0?'L':'R',foot=actor.steps[s],top=f.b['Thigh'+k]
    step(top)
    const length=f.b['Shin'+k].local.length()+f.b['Shoe'+k].local.length()-.00074
    sole.copy(foot.end).applyQuaternion(f.body.abs).add(f.body.at)
    const span=(top.at.x-sole.x)**2+(top.at.z-sole.z)**2
    let y=sole.y+soleRise(f,actor,s)
    if(!foot.fixed&&!actor.pace?.stop&&foot.pitch!==undefined&&foot.end.z<-.14&&foot.up>0){
      // The outside knee of a turning runner travels further than its
      // counterpart on the control rig. Recover that reach at the heel
      // once the toe has left the road, keeping some flex in the knee.
      const flex=length-.014
      const lift=top.at.y-y-sqrt(max(.1,flex*flex-span))
      const carry=clamp(lift,0,.107)*clamp(foot.up/.004)
      foot.end.y+=carry
      y+=carry
    }
    const level=y+sqrt(max(.022,length*length-span))
    const drop=min(0,level-top.at.y)
    shift=min(shift,drop)
  }
  f.b.Hips.node.position.y+=shift
  step(f.b.Hips)
}

// Hold the grip between the curled fingers and the thenar pad. Its radius
// and phase come from the actual clock, including the free ratchet travel.
const crankPoint=v(),palmCentre=v(),guideFinger=v(),outside=v(),leadElbow=v()
function crankArm(f,t,w) {
  const a=f.r
  const turn=wind(t),rise=sin(turn),fall=cos(turn)
  const pressure=curve((t-.254)/.278)*curve((3.169-t)/.344)
  const enter=1-curve((t+.078)/.627),release=curve((t-2.931)/.592)
  onClock(crank.x+crank.r*rise-.118*enter-.079*release,
    crank.y+crank.r*fall-.139*enter-.294*release,crank.z+.204*enter+.15*release,crankPoint)
  crankPoint.y-=f.parent.position.y
  outside.set(-1,.019+.15*rise,.03+.081*fall).normalize().applyQuaternion(f.body.abs)
  guideFinger.set(.11-.096*rise,-.043+.145*fall,1).normalize().applyQuaternion(f.body.abs)
  leadElbow.set(-.93,-1,-.352).applyQuaternion(f.body.abs)
  palmCentre.copy(crankPoint).addScaledVector(outside,.037).addScaledVector(guideFinger,-.007)
  if(w<1) {
    palmCentre.lerp(a.index.at,1-w)
    guideFinger.lerp(rest.copy(a.index.local).normalize().applyQuaternion(a.wrist.abs),1-w)
    outside.lerp(rest.set(-.914,.112,.49).applyQuaternion(f.body.abs),1-w)
  }
  hand(a,palmCentre,guideFinger,outside,leadElbow,.234+.629*pressure,true,-.086*w)
  if(a.thumb)bend(a.thumb,.117*pressure,.026*pressure,.382*pressure)
}

function guest(f,actor,time,dt) {
  actor.attendX=actor.attendY=actor.effort=0
  const {b,l,r}=f,gait=actor.stride,tip=actor.gesture
  const nod=tip>0?arc(actor.saluteTime??.684,.348,1.163,.299,.434):0
  const run=gait*curve((Math.abs(actor.speed)-1.8)/2.1),idle=1-gait
  const pace=actor.pace
  const sprint=f.sprint=pace?pace.run*gait:(f.sprint??0)+(run-(f.sprint??0))*(1-Math.exp(-9*dt))
  // Stair treads limit horizontal speed even at a run. Carry the higher
  // cadence in the elbows on the way up, open them for balance coming
  // down and turn the gaze towards the next few steps.
  const stairs=actor.stairRun,yaw=actor.mesh.rotation.y
  const slope=stairs?stairs.u*sin(yaw)+stairs.v*cos(yaw):0
  const rise=stairs?actor.stair*gait:0,downhill=rise*curve(-slope)
  const target=rise*curve((actor.speed-1.21)/.73)
  const effort=f.stepEffort=target+((f.stepEffort??0)-target)*
    (rise&&pace===f.armPace&&dt>0?Math.exp(-16*dt):0)
  const drive=max(sprint,effort*(.691+.086*slope))
  const spread=downhill*(.059+.105*drive)
  const bank=(pace?.bank||0)*gait,surge=(pace?.surge||0)*gait
  const steering=clamp((pace?.turn||0)*.033,-.227,.227)
  // Reversing a strafe can switch the support leg in one tick. Let
  // the shoulders carry through the turn instead of snapping to the
  // opposite frame of the captured arm swing.
  let phase=actor.walk
  if(dt>0&&pace===f.armPace&&pace?.guard&&!actor.stair){
    const d=phase-f.armPhase,delta=d-Math.round(d)
    phase+=clamp(delta,-1.91*dt,2.16*dt)-delta
  }
  f.armPhase=phase
  const counter=cos(phase*2*PI+.196+.196*sprint)*gait
  const weightShift=.717+.135*sprint
  const motion=travel(actor,sprint,phase),soft=idleMotion(time),wait=weight(time)
  const ease=idle*(1-tip)*(actor.clock?0:1)
  const spine=actor.bones[actor.rig.hip]
  approach(f,0,0,0)
  bend(b.Hips,(.052+.58*motion[0])*gait+.112*sprint+.41*surge-.024*idle,motion[1]*gait*.829+.039*idle-.041*counter-.37*steering,
    motion[2]*gait*.446-.31*bank+.023*idle+.378*wait[4]*ease)
  b.Hips.node.position.x=motion[9]*.512*gait+.09*bank+.021*idle+.084*soft[7]*idle+.515*wait[0]*ease+
    .013*sprint*cos(actor.walk*2*PI-.73)
  b.Hips.node.position.z=b.Hips.local.z
  b.Hips.node.position.y=spine.position.y-.014+motion[10]*.035*gait+.552*wait[1]*ease
  if(pace?.guard){
    const a=pace.guard
    b.Hips.node.rotation.y+=a*(.119-.71*b.Hips.node.rotation.y)
    b.Hips.node.rotation.z*=1-.54*a
    b.Hips.node.position.x*=1-.47*a
  }
  step(b.Hips)
  verticalFit(f,actor)
  // The fitted skeleton has a shorter stride than the control rig.
  // Limit its rebound *after* fitting, leaving immediate downward
  // travel for the supporting boot on an uneven pavement.
  const pelvis=b.Hips.node.position
  if(dt>0&&pace===f.lastPace&&pace?.stop&&!actor.stair){
    const rise=clamp((pelvis.y-f.lastHeight)*13,.035,.53)
    pelvis.y=min(pelvis.y,f.lastHeight+rise*dt)
    step(b.Hips)
  }
  f.lastHeight=pelvis.y
  f.lastPace=pace
  const pitch=.117*(actor.stair||0)*gait+.042*effort-.142*downhill+.024*nod+.045*gait+.16*sprint+.73*surge+(motion[3]-.66*motion[0])*gait*weightShift+.173*soft[3]*idle
  const twist=(motion[4]-.93*motion[1])*gait*weightShift+.217*soft[4]*idle+.58*wait[6]*ease+
    (.102+.051*sprint)*counter+.92*steering
  const lean=(motion[5]-.77*motion[2])*gait*(.53+.224*sprint)-.75*bank+.187*soft[5]*idle+(.439*wait[7]-.378*wait[4])*ease
  bend(b.Waist,pitch*.49,twist*.42,lean*.47-.019*idle)
  bend(b.Chest,pitch*.46+.014,twist*.44,lean*.53)
  bend(b.Back,pitch*.051,twist*.121,-.011*idle)
  bend(b.Neck,-.021-.031*gait-.098*sprint,.27*actor.look,.004*idle+.22*bank)
  bend(b.Head,.031*tip+.133*nod+.037*sprint+actor.nod+.36*soft[0]*idle+.59*(motion[6]-motion[3])*gait-.033*gait-.073*sprint-.62*surge+.222*downhill-.084*rise,
    .72*actor.look+.34*soft[1]*idle+.59*(motion[7]-motion[4])*gait+(.32*wait[9]-.58*wait[6])*ease-
      (.048+.043*sprint)*counter+.334*steering,
    .244*soft[2]*idle+.26*(motion[8]-motion[5])*gait+.34*bank)
  const t=actor.clock?.time
  const w=t<3.633?curve((t+.163)/.577)*curve((3.633-t)/.604):0
  if(w>0) {
    const a=wind(t),rise=sin(a),fall=cos(a)
    b.Hips.node.position.x+=w*(-.055-.027*rise)
    b.Hips.node.position.z+=w*(.042+.008*fall)
    step(b.Hips)
    bend(b.Waist,pitch*.49+w*(.248-.076*fall),twist*.42+w*(.192+.117*rise),lean*.47+w*.089)
    bend(b.Chest,pitch*.46+.014+w*.087,twist*.44+w*.154,lean*.53+w*.031)
    bend(b.Back,pitch*.051+w*.047,twist*.121+w*.081)
    bend(b.Neck,.046*w,-.214*w)
    bend(b.Head,w*(.121-.138*fall-.227*curve((t-2.81)/.54)),w*(-.404-.125*rise),w*(-.093-.041*fall))
  } else if(t>=3.633) {
    const u=curve((t-3.633)/2.037)*curve((actor.clock.duration-t)/1.42)
    const yaw=-1.891-f.parent.rotation.y
    const turn=Math.atan2(sin(yaw),cos(yaw))*u
    bend(b.Chest,pitch*.46+.014,twist*.44+.436*turn,lean*.53)
    step(b.Back)
    step(b.Neck)
    bend(b.Head,actor.nod-u*(.241+.053*sin(1.73*t)),.56*turn,.08*soft[2])
  }
  const pull=counter*(.041+.055*drive)
  const raise=.039*drive+.227*surge
  bend(l.clavicle,.021-.44*pull,.026+pull,.018+raise-.86*pull)
  bend(r.clavicle,.019+.44*pull,-.026+.091*w+pull,.012+.079*w-raise-.86*pull)
  if(actor.steps)for(const s of [-1,1])runningLeg(f,s,actor.steps[s],motion,gait,sprint,actor.walk,soleRise(f,actor,s),pace,dt)
  else for(const s of [-1,1])leg(f,s,-.071,.102,s*.07,s*.038)
  // Finish the swing even when a collision cuts travel to zero.
  // Drive the arms from a separate blend so neither wrist snaps
  // into the waiting pose on the first braking frame.
  const follow=dt>0&&pace===f.armPace?Math.exp(-9*dt):0
  const carry=f.carry=gait+max(0,(f.carry??0)-gait)*follow
  const pump=f.pump=drive+max(0,(f.pump??0)-drive)*follow
  f.armPace=pace
  runningArm(f,l,motion,pump,carry,0,soft,phase,bank,surge,spread)
  runningArm(f,r,motion,pump,carry,tip,soft,phase,bank,surge,spread)
  if(w>0)crankArm(f,t,w)
  // The measured overcoat has its own shoulder and wrist axes. Register
  // its knuckles to the very same rail as the basic body.
  const rail=actor.railGrip
  if(rail){
    const {s,k}=rail
    const arm=s>0?l:r
    outside.set(s,.005,.089).normalize().applyQuaternion(f.body.abs)
    guideFinger.set(-.073*s,.177,1).normalize().applyQuaternion(f.body.abs)
    leadElbow.set(.611*s,-1,-.147).applyQuaternion(f.body.abs)
    palmCentre.set(rail.x,1.433,rail.z).addScaledVector(outside,.039)
    if(k<1){
      palmCentre.lerp(arm.index.at,1-k)
      guideFinger.lerp(rest.copy(arm.index.local).normalize().applyQuaternion(arm.wrist.abs),1-k)
      outside.lerp(rest.set(.93*s,.121,.341).applyQuaternion(f.body.abs),1-k)
    }
    hand(arm,palmCentre,guideFinger,outside,leadElbow,.28+.612*k,true,.093*s*k)
    if(arm.thumb)bend(arm.thumb,.106*k,-s*.092*k,-s*.32*k)
  }
}

export function pose(f,role,time,score,actor,dt=1/60) {
  if(role==='hero')return guest(f,actor,time,dt)
  if(role==='watch'||role==='sentinel')return lookOut(f,time,role==='sentinel')
  if(role==='lady')rouge(f,time)
  else if(role==='bartender')blonde(f,time)
  else if(role==='sax')solo(f,time,score)
}

export { bend, face, hand, step }
