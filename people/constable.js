import * as THREE from 'three'
import { Form, TAU, sin, cos, clamp, smooth, mix } from './form.js'
import { reach } from './reach.js'
import { phase, sample } from './coachMotion.js'
import { localPoint } from './fleet.js'
import { atSide } from './coach.js'

const gold=0xe8ae5d,polish=0xffdd94,enamel=0x13213e,steel=0x38405a,leather=0x291a1d
const sides=[-1,1]
function shield(f,x,y,z,r){
  f.oval(x,y,z,r*.92,r*.92,.005,enamel,24)
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    const point=(t,v,q)=>[x+r*v*sin(t),y+r*v*cos(t),z+q]
    f.patch([point(a,.98,.008),point(a-.505,.56,.006),point(a,.08,.012)],gold)
    f.patch([point(a,.08,.012),point(a+.505,.56,.006),point(a,.98,.008)],polish)
    f.oval(...point(a,.98,.009),.002,.002,.002,gold,6,4)
  }
  f.oval(x,y,z+.011,r*.417,r*.417,.003,enamel,20)
  f.oval(x,y,z+.014,r*.185,r*.22,.003,polish,12)
}

function insignia(){
  const cap=new Form(),chest=new Form(),belt=new Form()
  shield(cap,0,.236,.104,.032)
  cap.stroke([[-.087,.198,.055],[-.049,.19,.092],[0,.188,.106],[.05,.19,.092],[.087,.198,.055]],.0039,gold,8,16)
  for(const s of sides)cap.oval(s*.089,.2,.055,.006,.007,.005,polish)
  shield(chest,.088,.178,.131,.038)
  chest.loft([[.182,.036,.005,.127,-.089],[.199,.036,.005,.126,-.089]],gold)
  for(let i=0;i<3;i++)chest.oval(-.111+.022*i,.191,.13,.009,.004,.003,i===1?enamel:0x7b2934)
  for(const s of sides){
    chest.stroke([[s*.077,.287,.062],[s*.114,.309,.028],[s*.169,.301,.017]],.0056,gold,7,8)
    chest.oval(s*.112,.306,.042,.009,.007,.009,polish)
  }
  belt.loft([[.041,.181,.132,-.006],[.046,.186,.137,-.006],[.109,.18,.134,-.006],[.113,.178,.132,-.006]],leather,36)
  belt.loft([[.043,.048,.01,.131],[.049,.053,.012,.131],[.104,.053,.012,.131],[.11,.048,.01,.131]],gold,12)
  belt.oval(0,.076,.142,.037,.024,.005,enamel)
  shield(belt,0,.076,.144,.018)
  // The open, rolled lip of the leather holster frames the draw.
  belt.loft([[-.121,.025,.023,.046,-.171],[-.072,.036,.047,.041,-.176],[.042,.039,.072,.019,-.18],[.072,.044,.067,.019,-.18]],leather,16)
  belt.loft([[.069,.044,.068,.019,-.18],[.074,.045,.069,.019,-.18]],0x795136,16)
  belt.oval(-.223,.044,.016,.004,.008,.008,gold)
  for(const x of [.095,.117,.136,.152]){
    const z=.134*Math.sqrt(1-(x/.183)**2)
    belt.loft([[.052,.009,.009,z,x],[.104,.009,.009,z,x]],0x916036,10)
    belt.oval(x,.104,z,.008,.004,.008,polish)
  }
  return {cap,chest,belt}
}

function revolver(drum,crane){
  const f=new Form()
  f.sweep([[0,-.085,-.037,.019,.029],[0,-.062,-.031,.02,.028],[0,.029,.002,.016,.021],
    [0,.044,.014,.014,.019]],.016,0x79402b,12)
  f.sweep([[0,.002,-.009,.016],[0,.042,-.019,.017],[0,.059,.004,.017],[0,.06,.089,.015]],.016,steel,12)
  f.sweep([[0,.061,.001],[0,.083,-.017]],.006,gold)
  drum.sweep([[0,0,-.03],[0,0,.029]],.032,steel,24)
  // The drum swings out on a front yoke. The spindle stays connected
  // even in the close lens view between the shooter's two gloves.
  crane.sweep([[0,0,0],[-.009,.012,-.004],[-.012,.045,-.007]],.007,steel,9)
  crane.sweep([[-.012,.045,-.022],[-.012,.045,.009]],.005,0x737086,9)
  crane.oval(-.012,.045,.009,.006,.006,.004,gold,10,5)
  for(let i=0;i<6;i++){
    const x=.026*cos(i*TAU/6),y=.026*sin(i*TAU/6)
    drum.sweep([[x,y,-.023],[x,y,.022]],.007,0x565f73,8)
    drum.oval(x,y,-.031,.005,.005,.003,gold)
    drum.oval(x,y,.03,.005,.005,.002,0x0e1222)
  }
  f.sweep([[0,.064,.079,.017],[0,.064,.105,.012],[0,.064,.204,.012]],.012,steel,16)
  f.sweep([[0,.064,.198],[0,.064,.205]],.0126,0xaf9576,16)
  f.sweep([[0,.064,.205],[0,.064,.206]],.007,0x080b14,12)
  f.sweep([[0,.044,.085],[0,.044,.172]],.007,gold,10)
  f.oval(0,.077,.191,.004,.009,.006,steel)
  f.stroke([[0,.015,.056],[0,-.011,.052],[0,-.015,.023],[0,.005,.015]],.003,gold,8,14)
  f.stroke([[0,.018,.029],[0,.008,.025],[0,0,.03]],.003,steel,6,6)
  return f
}

const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion()
const local=v(),ankle=v(),d=v(),k=v(),up=v(),axis=v(),knee=v()
const basis=new THREE.Matrix4(),orient=q(),low=q(),shoe=q(),previous=q()
const yAxis=v().set(0,1,0)

// Preserve both leg lengths throughout a turn from the wheel, including
// the planted outside shoe during the weight transfer over the running board.
function placeLeg(a,s,x,y,z,yaw,weight){
  const {bones,rig}=a,L=rig.legs[s]
  const hip=bones[L.hip],shin=bones[L.knee],foot=bones[L.foot],pelvis=bones[rig.hip]
  ankle.set(x,y,z).sub(pelvis.position).sub(hip.position)
  const span=clamp(ankle.length(),.057,.84695),r=.426,b=.421
  d.copy(ankle).normalize()
  k.set(.169*s+.54*sin(yaw),.06,.68+.32*cos(yaw))
  k.addScaledVector(d,-d.dot(k)).normalize()
  const reach=(r*r-b*b+span*span)/(2*span)
  knee.copy(d).multiplyScalar(reach).addScaledVector(k,Math.sqrt(Math.max(0,r*r-reach*reach)))
  up.copy(knee).normalize().negate()
  axis.crossVectors(up,k).normalize()
  k.crossVectors(axis,up)
  orient.setFromRotationMatrix(basis.makeBasis(axis,up,k))
  low.setFromAxisAngle(axis.set(1,0,0),Math.acos(clamp((span*span-r*r-b*b)/(2*r*b),-1,1)))
  previous.multiplyQuaternions(orient,low).invert()
  shoe.setFromAxisAngle(yAxis,yaw)
  hip.quaternion.slerp(orient,weight)
  shin.quaternion.slerp(low,weight)
  foot.quaternion.slerp(previous.multiply(shoe),weight)
}

// Coordinates in the door frame. The torso ducks under the roof before
// the pelvis rises. The shoe moving second stays on the pedals until the
// first clears the sill. The same marks are played in reverse to reboard.
const exit=[
  // beat   across    along   yaw     pelvis    lean
  [0,       .329,    -.055,   0,      .616,    .096],
  [.156,    .342,    -.064,   .085,   .604,    .217],
  [.329,    .415,    -.104,   .52,    .597,    .468],
  [.513,    .641,    -.19,    1.04,   .619,    .695],
  [.682,    .972,    -.394,   1.155,  .677,    .679],
  [.822,   1.278,    -.802,   .941,   .829,    .351],
  [.927,   1.415,   -1.076,   .478,   .917,    .109],
  [1,      1.454,   -1.09,    .293,   .937,    .026]
]
// The rear corner of the door traces a 1.44 m arc. Back away on two
// short steps as it swings closed, keeping one shoe planted at all times.
const first=[[0,.459,.345,.533,.126],[.218,.466,.353,.512,.15],[.389,.696,.465,.124,.879],
  [.523,1.047,.426,.022,1.251],[.707,1.394,.094,-.736,1.197],[.843,1.394,.094,-.736,1.124],
  [.888,1.481,.151,-.955,.711],[.944,1.541,.094,-1.183,.371],[1,1.541,.094,-1.183,.371]]
const last=[[0,.215,.322,.604,-.058],[.392,.249,.349,.493,.204],[.538,.514,.392,.296,.689],
  [.685,.919,.452,-.064,.997],[.768,1.167,.296,-.383,.896],[.841,1.242,.094,-.738,.592],
  [.944,1.242,.094,-.738,.592],[.971,1.295,.136,-.863,.471],[1,1.355,.094,-.994,.32]]
const body=[],foot=[]
const grip=v()

// Both wrists start on the actual, turning wheel. The near hand pushes
// the open leaf, then braces the bench. As the shoulders turn, the far
// hand slides along the door rail, drawing it shut on the last step.
function brace(u,j,t,turn,blend,slump){
  const {actor:a,car:c,side:s}=u
  const rim=j*1.16-(c.steering?.rotation.z||0)
  grip.set(.329+.207*sin(rim),1.016+.181*cos(rim),.291+.101*cos(rim))
  const near=j===s
  const release=near?phase(t,.439,.681):phase(t,.707,.848)
  const panel=c.panels?.[s>0?1:0]?.leaf
  const toDoor=near?phase(t,.006,.121):phase(t,.274,.462)
  if(panel&&toDoor){
    const along=near?.051:mix(.264,-.357,phase(t,.39,.692))
    const height=near?.835:mix(.868,1.069,phase(t,.545,.793))
    local.set(s*(near?.569:.562),height,along)
    local.applyQuaternion(panel.quaternion).add(panel.position)
    grip.lerp(local,toDoor)
  }
  if(near)grip.lerp(local.set(s*.739,.779,-.448),phase(t,.236,.462))
  const x=u.side*body[1]+(s===-1?.658*(1-phase(t,0,.51)):0)
  const dx=s*(grip.x-x),dz=grip.z-body[2]
  const across=s*(dx*cos(turn)-dz*sin(turn)),along=dx*sin(turn)+dz*cos(turn)
  // Swing the cuff clear of the closing door before lowering the wrist.
  const swing=near?phase(t,.417,.619)*(1-phase(t,.723,.911)):0
  const lift=near?-.097*swing:.127*sin(Math.PI*release)
  const behind=near?.082+.253*swing:mix(.082,-.058,phase(t,.829,.92))
  const p=[mix(across,j*(.244+.127*swing),release),mix(grip.y-.14*slump,.884,release)+lift,mix(along,behind,release)]
  const roll=near?phase(t,.017,.276):phase(t,.289,.795)
  const wrist=mix(-1.296,near?-.181:-.652,roll)
  const yaw=near?s*.714*toDoor:-s*.773*phase(t,.661,.877)
  // An outward elbow pole keeps the bracing arm clear of the rear jamb
  // as its hand moves from the seat to a balancing swing by the hip.
  const brace=near?phase(t,.225,.369)*(1-phase(t,.761,.926)):0
  reach(a,j,p,[j*(mix(.46,.555,toDoor)+brace*.984),-1+.441*brace,-.481+.342*brace],
    [wrist,yaw,s*.049],blend,mix(.79,.184,release))
}
export function inCar(u){
  const a=u.actor,c=u.car,t=u.exit,s=u.side
  sample(exit,t,body)
  const lateral=s*body[1]+(s===-1?.658*(1-phase(t,0,.51)):0)
  localPoint(c.position,c.yaw,lateral,body[2],a.position)
  a.position.y=mix(c.position.y,u.floor,phase(t,.53,.872))
  a.mesh.rotation.y=c.yaw+body[3]*s
  a.speed=0
}
export function ride(u){
  const {actor:a,side:s,exit:t,slump=0}=u
  a.instrument=1-phase(t,.28,.60)
  const {bones,rig}=a,waist=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
  const blend=1-phase(t,.922,1)
  sample(exit,t,body)
  const turn=body[3]
  waist.position.lerp(local.set(0,body[4]-.073*slump,0),blend)
  waist.quaternion.slerp(orient.identity(),blend)
  const lean=body[5]+.609*slump,duck=phase(t,.211,.442)*(1-phase(t,.51,.815))
  chest.rotation.set(lean,.183*s*duck,-.124*s*duck+.193*slump)
  head.rotation.set(-.63*lean+.24*duck+.618*slump,s*.352*phase(t,0,.27)*(1-phase(t,.31,.67)),.132*s*duck)
  for(const j of sides){
    const side=j*s,raise=side===1
    sample(raise?first:last,t,foot)
    const dx=foot[1]-body[1],dz=foot[3]-body[2]
    placeLeg(a,j,s*(dx*cos(turn)-dz*sin(turn)),foot[2],dx*sin(turn)+dz*cos(turn),(foot[4]-turn)*s,blend)
    brace(u,j,t,turn,blend,slump)
  }
}

function checkWindow(u,s){
  const {actor:a,window:c,windowSide:side,cuff:t}=u
  const handle=s!==side
  const knock=sin(Math.PI*phase(t,.348,.564))+sin(Math.PI*phase(t,.593,.782))
  const z=handle?(c.variant%2?-.273:-.61):.038
  const radius=handle?atSide(z)[0]+.146:.841+.109*knock
  localPoint(c.position,c.yaw,side*radius,z,local)
  const x=local.x-a.position.x,d=local.z-a.position.z,r=a.mesh.rotation.y
  const y=c.position.y-a.position.y+(handle?.902:1.294+.056*knock)
  reach(a,s,[x*cos(r)-d*sin(r),y,x*sin(r)+d*cos(r)],
    [s*.582,-.79,-.326],[handle?-1.138:-1.467,-s*.054,-s*.072],u.grab,handle?.626:.976)
}

function footPose(u,time){
  const a=u.actor,{bones,rig}=a,waist=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
  const {aim,draw,duck,flinch}=u
  const reachForCuff=u.grab,stopped=1-smooth(a.speed/1.9)
  if(duck>.002||aim>.002||reachForCuff>.002){
    const brace=Math.max(duck,aim*.88,reachForCuff)*stopped
    waist.position.y-=.071*brace+.381*duck
    waist.quaternion.slerp(orient.identity(),brace)
    chest.rotation.x+=.112*aim+.327*duck+.229*reachForCuff
    chest.rotation.y-=.127*brace
    head.rotation.x-=.104*aim+.243*duck+.159*reachForCuff+.6*u.pitch*aim
    head.rotation.y+=.116*brace
    if(u.window){
      // Reach below the sill by bending the knees and turning the near
      // shoulder in. The front wheel can be a curb lower than the shoes.
      const curb=clamp(a.position.y-u.window.position.y,0,.16)
      waist.position.y-=(.066+.66*curb)*reachForCuff
      chest.rotation.x+=.169*reachForCuff
      chest.rotation.y+=(.127+.084*u.windowSide)*reachForCuff
      head.rotation.x-=.081*reachForCuff
    }
    for(const s of sides)placeLeg(a,s,s*(.181+.047*duck),.093,s*(.132+.184*duck),s*.22,brace)
  }
  if(draw>.002){
    const ready=phase(draw,.4,.91)
    // Six reports, then a readable pause. Tip the cylinder into the
    // waiting glove and turn it home before bringing the sights back up.
    const t=u.loading
    const lower=phase(t,.028,.246)*(1-phase(t,.765,.968))*ready
    const open=phase(t,.166,.294)*(1-phase(t,.688,.803))*ready
    const palm=phase(t,.241,.391)*(1-phase(t,.557,.761))*ready
    const muzzle=mix(mix(.97,-u.pitch,aim)-.265*flinch,-.436+.842*palm,lower)
    // Bring the forearms back to a chest hold at close quarters. Moving
    // both wrists together preserves the supporting hand under the grip.
    const close=u.retain*aim*(1-lower)
    const x=mix(-.247,mix(-.143,-.083,aim),ready)+.058*lower+.074*close
    const y=mix(.998,1.191+.267*aim+.362*aim*u.pitch+.053*flinch,ready)-duck*.446+.037*lower-.251*close
    const z=mix(.093,.291+.235*aim-.104*flinch,ready)-.048*lower-.333*close
    const wrist=clamp(muzzle-1.399,-2.13,-.173)
    head.rotation.x+=.286*lower
    reach(a,-1,[x,y,z],[-.51,-.727,-.478],[wrist,.011+.382*lower,.009-.296*lower],phase(draw,0,.448),.981)
    reach(a,1,[x+.113+.058*lower+.074*palm,y-.035+.119*lower-.072*palm,z+.029+.096*lower],
      [.659,-.926,-.309],[mix(wrist,-1.318,lower),-.21-.881*lower,-.052],ready,.961-.34*open)
    u.gun.rotation.x=1.399
    u.crane.rotation.z=-1.44*open
    u.cylinder.rotation.z=1.754*open+phase(t,.309,.7)*TAU*2/3-.716*flinch
  }
  if(reachForCuff>.001)for(const s of sides){
    if(u.window)checkWindow(u,s)
    else reach(a,s,[s*.136,1.233-.086*s,.579],[.583*s,-.6,-.31],[-1.32,-s*.34,.137*s],reachForCuff,.514)
  }
  if(u.signal>.003){
    // The wrist comes up before the elbow opens. Keep the palm facing
    // the suspect, with a little give at the shoulder on each stride.
    const stop=u.signal
    const beat=sin(a.walk*TAU)
    reach(a,1,[.322+.043*(1-stop),1.34+.184*stop+.023*beat,.351+.11*stop],
      [.823,-1,-.347],[-2.885,1.448+.227*a.look,-.096],stop,.061)
  }
  if(u.mode==='search')head.rotation.y+=.64*sin(time*2.26+u.id)
}

export function createConstables(ink,cast,crowd,city){
  const pieces=insignia()
  pieces.cylinder=new Form()
  pieces.crane=new Form()
  pieces.gun=revolver(pieces.cylinder,pieces.crane)
  const material=ink(0xffffff,{vertexColors:true,metal:.56,lit:.96,rim:.58})
  const geometry={}
  for(const key in pieces)geometry[key]=pieces[key].surface()
  function fit(u){
    const a=cast.add({role:'walker',street:true,officer:true,hat:true,detail:true,vehicle:3,
      variant:[1,5,0,1][u.id%4],size:[1,.986,1.006,.982][u.id%4],build:1+.034*sin(u.id*2.45),seed:82.62+2.4*u.id},0,0,0)
    a.officer=true
    a.ground=city.floor
    a.footing=crowd.footing
    a.mesh.name='Nocturne • patrolman '+(u.id+1)
    a.active=a.mesh.visible=false
    a.fitting?.then(()=>{a.companyRange=1.32})
    const attach=(key,bone)=>{
      const piece=new THREE.Mesh(geometry[key],material)
      a.bones[bone].add(piece)
      return piece
    }
    attach('chest',a.rig.chest)
    attach('cap',a.rig.head)
    attach('belt',a.rig.hip)
    u.gun=attach('gun',a.rig.arms[-1].hand)
    u.gun.position.set(0,-.089,.009)
    u.gun.visible=false
    u.crane=new THREE.Mesh(geometry.crane,material)
    u.crane.position.set(.012,.008,.089)
    u.gun.add(u.crane)
    u.cylinder=new THREE.Mesh(geometry.cylinder,material)
    u.cylinder.position.set(-.012,.045,-.042)
    u.crane.add(u.cylinder)
    u.muzzle=new THREE.Object3D()
    u.muzzle.position.set(0,.064,.206)
    u.gun.add(u.muzzle)
    u.pose=(actor,time)=>{if(actor.seatedPatrol||u.mode==='exit'||u.mode==='board')ride(u);else footPose(u,time)}
    a.afterPose=u.pose
    u.actor=a
    crowd.officers.push(a)
  }
  function dispose(){
    material.dispose()
    for(const g of Object.values(geometry))g.dispose()
  }

  // Capture the exact last grip before the collapse pose replaces it.
  // The geometry stays shared. Aim the short fall at a free patch of
  // pavement beside the actor so it can't finish inside a nearby car.
  function drop(u,scene,route){
    const a=u.actor,object=u.gun.clone()
    u.gun.updateWorldMatrix(true,false)
    u.gun.matrixWorld.decompose(object.position,object.quaternion,object.scale)
    scene.add(object)
    const origin=object.position.clone(),end=a.position.clone()
    const yaw=a.mesh.rotation.y,side=u.id%2?1:-1
    for(const shift of [1.25,-1.28,2.1,-2.19,.34]){
      const x=end.x+.741*sin(yaw+side*shift),z=end.z+.741*cos(yaw+side*shift)
      if(!route.clear(x,z,.209,a))continue
      const floor=city.floor(x,a.position.y,z)
      if(Math.abs(floor-end.y)>.27)continue
      end.set(x,floor,z)
      break
    }
    end.y+=.033
    const duration=(.68+Math.sqrt(.68**2+19.62*Math.max(0,origin.y-end.y)))/9.81
    const initial=object.quaternion.clone()
    const flat=q().setFromEuler(new THREE.Euler(0,yaw+1.21*side,side*Math.PI*.5,'YXZ'))
    const hinge=object.children[u.gun.children.indexOf(u.crane)]
    u.dropped={object,origin,end,initial,flat,side,duration,hinge,tilt:hinge.rotation.z,age:0,rest:false}
  }
  function settle(r,dt,sound){
    const {object:o,duration:T,end}=r
    const hit=r.age<T&&r.age+dt>=T
    r.age+=dt
    const t=clamp(r.age/T),bounce=clamp((r.age-T)/.183)
    o.position.lerpVectors(r.origin,end,t)
    o.position.y+=4.905*(T*T*t*(1-t)+.183**2*bounce*(1-bounce))
    o.quaternion.slerpQuaternions(r.initial,r.flat,smooth(t))
    o.rotateZ(TAU*t*r.side)
    o.rotateX(.208*sin(Math.PI*bounce))
    r.hinge.rotation.z=r.tilt*(1-smooth(t/.74))
    if(hit)sound?.play?.('fleck',end.x,end.y,end.z,.48)
    r.rest=bounce===1
  }
  return {fit,dispose,drop,settle}
}
