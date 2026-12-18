import * as THREE from 'three'
import { Root, Joint, CompanyRig } from './companyRig.js'
import { travellingSuit } from './localDress.js'
import { art } from '../render/atelier.js'
import { atelier, perform } from './couture.js'
import { fitCompany, disposeCompany } from './companyWear.js'
import { castStream, nearCast } from './castStream.js'
import { Form, TAU, abs, angle, atan2, clamp, cos, damp, detailRange, max, min, mix, sin, smooth, sqrt } from './form.js'
import { mouth, portrait } from './portrait.js'
import { expressions } from './acting.js'
import { carry } from './station.js'
import { galaDress, coupe } from './gala.js'
import { tell } from './conversation.js'
import { stride } from './stride.js'
import { foreground } from './foreground.js'
import { cadence, balance } from './gait.js'
import { streetPose, streetArm } from './streetMotion.js'
import { passing } from './streetwear.js'
import { reply as converse, toast } from './social.js'
import { eveningWear } from './evening.js'
import { silhouette } from './silhouette.js'
import { wardrobe, neck, jacket, dress, sleeves, trousers, barArms, barberCape, newspaper } from './tailor.js'
import { playingArms, tenor } from './tenor.js'
import { keyboardArms, keyboardJoints, playPiano } from './keyboard.js'
import { groom } from './grooming.js'

const sides = [-1, 1]
const BEAT = 76 / 60
const embouchure=new THREE.Vector3(mouth[0],mouth[1]-1.536,mouth[2]-.015)
const pivot=new THREE.Vector3()

function rigging(style) {
  const bones = [], origins = []
  const ensemble=style.role!=='hero'
  function joint(name, parent, x, y, z) {
    const bone = !ensemble?new THREE.Bone():parent===null?new Root():new Joint(bones[0])
    bone.name = name
    const rest = new THREE.Vector3(x,y,z)
    bone.position.copy(rest)
    if (parent !== null) {
      bone.position.sub(origins[parent])
      bones[parent].add(bone)
    }
    origins.push(rest)
    return bones.push(bone) - 1
  }
  const hip = joint('Pelvis',null,0,.941,0)
  const chest = joint('Spine',hip,0,1.14,0)
  const head = joint('Head',chest,0,1.536,.015)
  const skirt = joint('Hem',hip,0,.84,0)
  const legs = {}, arms = {}, keys = []
  for (const s of sides) {
    const x = s * (style.woman ? .08 : .098)
    const u = s * (style.woman ? .194 : .239)
    const n = s < 0 ? 'R' : 'L'
    const upper = joint('Shoulder.'+n,chest,u*.93,1.414,0)
    const lower = joint('Elbow.'+n,upper,u,1.144,0)
    const hand = joint('Wrist.'+n,lower,u,.85,0)
    arms[s] = { upper, lower, hand }
    if(style.dance||style.social||style.role==='hero')arms[s].hinge=joint('Sleeve.'+n,upper,u,1.144,0)
    if(style.officer||style.role==='hero'||style.carrying&&s===1||(style.social&&!(style.glass&&s===(style.side??1)))) {
      const fingers=joint('Knuckles.'+n,hand,u,.759,0)
      const curl=joint('Fingertips.'+n,fingers,u,.723,0)
      const thumb=joint('Thumb.'+n,hand,u-s*.017,.811,.024)
      Object.assign(arms[s],{fingers,curl,thumb})
    }
    const thigh = joint('Thigh.'+n,hip,x,.934,0)
    const knee = joint('Knee.'+n,thigh,x,.508,0)
    const foot = joint('Ankle.'+n,knee,x,.087,0)
    legs[s] = {hip:thigh,knee,foot}
    if (style.sax) for (let i=0;i<4;i++) {
      keys.push(joint('Key.'+n+i,chest,s*.052,(s>0?1.373:1.109)-i*.022,s>0?.323:.292))
    }
  }
  const rig={bones,hip,chest,head,legs,arms,keys,skirt}
  if(style.role==='barber')rig.shear=joint('Shear pivot',arms[-1].hand,-.16,.737,0)
  if(style.bar||style.sax||style.dance||style.social) {
    rig.face={
      lids:joint('Lids',head,0,1.654,.113),
      brow:joint('Brow',head,0,1.678,.111),
      lip:joint('Lower lip',head,0,1.584,.124)
    }
  }
  if(style.dance||style.social)expressions(rig,joint)
  if(style.role==='pianist')keyboardJoints(rig,joint)
  // A fitted sleeve uses the bisector at the elbow. Append the controls
  // after the existing joints, keeping the player's other indices stable.
  if(art)for(const s of sides) {
    const arm=arms[s]
    if(arm.hinge!==undefined)continue
    const p=origins[arm.lower]
    arm.hinge=joint(s<0?'Sleeve.R':'Sleeve.L',arm.upper,p.x,p.y,p.z)
  }
  return rig
}

function describe(opts) {
  const role = opts.role
  const sax = role === 'sax'
  const woman = ['carmine','lady','bartender','gown','ladyClock','dancer','flapper','waitress'].includes(role)
  const bar = role === 'lady' || role === 'bartender'
  const walking = role === 'flapper' || role === 'walker' || role === 'hero'
  return {
    variant: 0, role, sax, woman, bar, walking,
    social:!opts.street&&(role==='gent'||role==='gown'),
    hat: !woman && role !== 'gent' && role !== 'partner',
    blonde: role === 'bartender' || role==='waitress', detail: !(role==='flapper' || role==='walker'), ...opts
  }
}

function sculpt(style, rig) {
  if(style.dance)return eveningWear(rig,style)
  const f = new Form(true)
  const c = wardrobe(style)
  if (style.sax || style.celebrant && style.glass) f.material(0)
  if(!style.railDress)trousers(f,rig,c,style)
  if(style.railDress)travellingSuit(f,rig)
  else if(style.role==='customer')barberCape(f,rig,c)
  else if(style.gala&&style.woman)galaDress(f,rig,c)
  else if (style.woman) dress(f,rig,c,style)
  else jacket(f,rig,c,style)
  // The bench camera sees the player's sleeves and lap. Append face and
  // collar last so the head can be excluded without hiding either hand.
  const keyboard=style.role==='pianist'
  if(keyboard)keyboardArms(f,rig,c)
  const seatedCount=f.indices.length
  neck(f,rig,c,style)
  f.at(rig.head)
  portrait(f,c,style,rig)
  if (style.sax) {
    const first=f.positions.length
    playingArms(f,rig,c)
    f.material(1)
    tenor(f,rig.chest)
    // Set a shorter drop for this player, with the bow just below his waist.
    // Carry the keywork and playing wrists with it, keeping the reed at the lip.
    for(let i=first+1;i<f.positions.length;i+=3) {
      const y=f.positions[i]
      f.positions[i]+=.116*max(0,1.574-y)
    }
  } else if (style.bar) barArms(f,rig,c,style.role==='bartender')
  else if(style.role==='reader') newspaper(f,rig,c,style.loosePages)
  else if(!style.railDress&&!keyboard && style.role!=='customer')sleeves(f,rig,c,style)
  if(style.celebrant && style.glass) {
    const side=style.side??1
    f.at(rig.arms[side].hand)
    f.material(1)
    coupe(f,side*(style.woman?.194:.239),side)
  }
  const surface=f.surface()
  if(keyboard)surface.userData.seatedCount=seatedCount
  return surface
}

// The two women take turns speaking and looking back toward one another.
// The soloist closes his eyes on held phrases without breaking the lip seal.
function expression(actor,time,score) {
  const {style,bones,rig,seed}=actor
  const {lids,brow,lip}=rig.face
  const cycle=time+seed*.29+.26*sin(time*.78+seed)
  const blink=smooth(1-abs((cycle%4.34)-2.26)/.122)
  const turn=sin(.893*time+.51)*(style.role==='lady'?1:-1)
  const speaking=style.sax?0:smooth((turn-.21)*1.86)
  const vowel=.52+.32*sin(time*19.31+seed)+.16*sin(time*26.11)
  const held=style.sax?smooth(((score?.breath??.55+.28*sin(time*1.41))-.55)*3.8):0
  const gaze=max(blink,.77*held)
  bones[lids].scale.y=1-.932*gaze
  bones[lids].position.y=.118-.0017*gaze
  bones[brow].position.y=.142+.0037*speaking-.002*held+.0015*sin(time*2.28+seed)
  bones[brow].rotation.z=.01*sin(time*2.14+seed)+.031*speaking
  bones[lip].position.y=.048-.0063*speaking*vowel
  bones[lip].scale.x=1+.106*speaking*(1-vowel)
}

// The stance leg follows the distance actually travelled. The free foot
// advances on a separate arc, with its knee solved from the two leg lengths.
function articulate(actor,time,dt,score) {
  if(actor.style.dance)return
  direct(actor,time,dt,score)
  if(actor.promenade||actor.news)passing(actor,time)
  else if(actor.style.street&&actor.style.walking)actor.bones[actor.rig.head].rotation.y+=actor.look
  actor.afterPose?.(actor,time,dt)
  for(const side of sides) {
    const arm=actor.rig.arms[side]
    if(arm.hinge!==undefined) {
      const seam=actor.bones[arm.hinge],forearm=actor.bones[arm.lower]
      seam.position.copy(forearm.position)
      seam.quaternion.identity().slerp(forearm.quaternion,.5)
    }
  }
}

function direct(actor,time,dt,score) {
  const {style,rig,bones,seed} = actor
  const musicBeat=score?.beat??time*BEAT
  const phase = musicBeat * TAU + seed
  const slow = time * 1.632 + seed
  if(rig.face&&!style.social)expression(actor,time,score)
  const hip = bones[rig.hip], chest = bones[rig.chest], head = bones[rig.head]
  if(style.role==='pianist') return playPiano(actor,dt,musicBeat,score)
  if(style.role==='aeronaut') {
    // One hand grips the rail. The other pulls the brass valve line.
    const tension=actor.burner??0
    if(tension>.44)actor.hold=1.16
    else actor.hold=max(0,(actor.hold??0)-dt)
    actor.pull=clamp((actor.pull??0)+(actor.hold>0?1:-1)*dt*1.36)
    const fire=smooth(actor.pull)
    const right=rig.arms[-1],left=rig.arms[1]
    hip.position.set(.008,.932,.015)
    chest.rotation.set(.038+.0053*sin(slow),.005*sin(slow*.418),.004*cos(slow*.327))
    head.rotation.set(.047+.045*cos(slow*.71),-.397+.24*sin(slow*.394),-.026)
    for(const s of sides) {
      const foot=rig.legs[s]
      bones[foot.hip].rotation.set(-.097*s,.135*s,.109*s)
      bones[foot.knee].rotation.x=.039
      bones[foot.foot].rotation.x=.097*s-.039
    }
    bones[right.upper].rotation.set(-1.0486,-.0069,-.4121)
    bones[right.lower].rotation.set(-.4225,-.2069,-.2138)
    bones[right.hand].rotation.set(.9295,.1486,.0967)
    bones[left.upper].rotation.set(mix(.399,-2.616,fire),mix(.093,-.199,fire),mix(.244,.0749,fire))
    bones[left.lower].rotation.set(mix(-1.23,-.243,fire),mix(-.03,-.133,fire),mix(-.85,-.191,fire))
    bones[left.hand].rotation.set(-.0024*fire,.093,.12)
    return
  }
  if(style.seat) {
    const reader=style.role==='reader',customer=style.role==='customer',film=style.role==='cinemagoer'
    const lean=reader?.075:film?-.039:customer?0:.019
    hip.position.set(0,style.seat+.095,0)
    chest.rotation.set(lean+.014*sin(slow*.33),.039*cos(slow*.45),.013*sin(slow*.39))
    head.rotation.set((reader?.215:customer?-.186:film?-.16:.019)+.031*cos(slow),
      (customer?.114:0)+.07*sin(slow*.61),customer?.069:.019*sin(slow))
    for(const s of sides) {
      const leg=rig.legs[s],arm=rig.arms[s]
      const hipAngle=style.seat>.68?-1.073:film?-1.307:-1.419
      const shin=style.seat>.68?-.069+s*.079:.094+s*.112
      bones[leg.hip].rotation.set(hipAngle,s*.086,s*.041)
      bones[leg.knee].rotation.x=shin-hipAngle
      bones[leg.foot].rotation.x=-shin+(style.seat>.68?.162:0)
      const raiser=style.glass&&s>0
      const sip=raiser?smooth((sin(slow*.39)-.743)*4.21):0
      bones[arm.upper].rotation.set((raiser?-.176:-.05)-.32*sip,.021*s,.096*s)
      bones[arm.lower].rotation.set((raiser?-1.46:-.997)-.816*sip,raiser?-.266:0,-s*.219)
      bones[arm.hand].rotation.x=raiser?-.181:.176
    }
    return
  }
  if (style.sax) {
    const sway = sin(phase*.25), phrase = sin(phase*.122 + .65)
    hip.position.set(.013*sway,.933+.003*cos(phase),.003)
    hip.rotation.set(-.012,.022*sway,.009*sway)
    const breath=score?.breath??.53
    chest.rotation.set(.096-.042*breath+.034*sin(phase*.5)-.062*phrase,.073*sway,.024*phrase)
    head.rotation.set(.151+.018*breath+.019*sin(phase*.5),-.02+.012*cos(phase*.5),.008*cos(phase))
    // Nod around the reed. A neck-only pivot would draw his lips away from it.
    head.position.set(0,.396,.015).add(embouchure)
      .sub(pivot.copy(embouchure).applyQuaternion(head.quaternion))
    for (let i=0;i<rig.keys.length;i++) {
      const up = score?breath*((score.reed*7+3*i)%11<5?1:.04):
        smooth((sin(phase*(i%3===1?1:.5)+i*2.4)+.35*sin(phase*1.5+i*.55)-.016)*1.9)
      const key=bones[rig.keys[i]]
      key.rotation.y = mix(key.rotation.y,(i<4?-1:1)*.29*up,damp(29,dt))
    }
    for (const s of sides) {
      bones[rig.legs[s].hip].rotation.set(.092*s,-.083*s,.066*s)
      bones[rig.legs[s].knee].rotation.x = .046
      bones[rig.legs[s].foot].rotation.x = -.092*s-.046
    }
    return
  }
  if (style.bar) {
    const blonde = style.role==='bartender'
    const look = smooth((sin(.68*time+seed)-.52)*2.5)
    hip.rotation.z = blonde ? -.015 : .053
    chest.rotation.set((blonde?.135:.029)+.009*sin(slow),.016*sin(slow*.56),
      (blonde?0:-.038)+.009*cos(slow*.51))
    const response=.031*sin(slow*1.52)*smooth((.65+cos(.683*time+seed))*.86)
    head.rotation.set((blonde?-.224:.122)+response+.015*cos(slow*1.6),
      (blonde?-.079:-.978)+.079*sin(slow*.59)+(blonde?-.183:.251)*look,
      (blonde?-.083:.071)+.018*sin(slow))
    bones[rig.skirt].rotation.z = -hip.rotation.z+.024*sin(slow*.7)
    return
  }
  const speed = abs(actor.speed)
  const player=style.role==='hero'
  const rolling=player||style.walking&&style.street&&!style.seat
  const run = rolling?cadence(actor,speed,dt):smooth((speed - 1.8) / 2.1)
  const fitted=art&&style.walking
  let span=player?mix(1.456,2.891,run):mix(fitted?(style.woman?1.294:1.282):
    style.role==='flapper'?1.114:style.role==='walker'?1.247:1.34,2.26,run)
  const ascent=actor.stair||0,pace=actor.pace
  if(rolling&&!player){
    const measure=pace.measure
    span=mix((style.woman?1.296:1.32)*measure,(style.woman?2.478:2.632)*measure,run)
  }
  if(player&&pace.direct){
    span=mix(1.211-.117*pace.back,.686,pace.width)
    span*=1-.247*smooth((abs(pace.turn)-1.19)/6.1)
  }else if(rolling&&!ascent)span*=1-.428*pace.side
  if(ascent){
    const cycle=actor.stairRun?2*actor.stairRun.tread/actor.mesh.scale.z:.526
    span=mix(span,cycle*(1+smooth((speed-1.21)/.73)),ascent)
  }
  let weight=smooth(speed/.73), stepScale=1
  if(player && actor.precision && speed<.996 && !ascent) {
    // Partial thumbstick deflection makes shorter steps. Scale the
    // phase by the sole's actual reach, so it can stay planted while
    // the player's weight passes it, even at a very slow pace.
    const reach=.842+.158*smooth(speed/.996)
    stepScale=max(.123,speed/(.582+.418*speed))
    weight=clamp(speed/(.582+.418*speed)/reach)
  }
  if(player&&pace.direct){
    // A quick pivot can consume all of a planted foot's travel before
    // the body has covered its normal step length.
    if(speed>.063)span=min(span,2.65*speed/(max(.01,abs(pace.turn))*stepScale))
    pace.span=span*stepScale
    if(speed>.063||pace.reverse)balance(actor,pace,dt)
  }else if(rolling&&!ascent&&pace.launch) {
    // Start over the shoe already under load. The first opposite heel
    // now falls at the next half cycle, including the footstep cue.
    const half=Math.floor(actor.walk*2),side=half%2?-1:1
    const heel=actor.steps?.[side]?.v??-.066*side
    actor.walk=.5*half+clamp(.227-heel/span,.125,.325)
  }
  actor.walk+=dt*speed/(span*actor.mesh.scale.z*stepScale)
  actor.stride = mix(actor.stride,weight,damp(14,dt))
  const gait = actor.stride, cycle = actor.walk, beat = TAU*cycle
  const cross = cos(beat), transfer = sin(beat), idle = 1-gait
  const sway = sin(slow*.55)
  const level = mix(.94, .899 + .039*run - (.032+.044*run)*cos(2*beat),gait)
  hip.position.set(.017*transfer*gait+.013*sway*idle,level,.003)
  hip.rotation.set(-.017*idle, -.092*cross*gait+.024*sway*idle,.032*transfer*gait+.019*idle*sway)
  chest.rotation.set(.021+.011*sin(slow)+.175*gait*run+.124*gait*ascent,
    .196*cross*gait+.054*idle*sway, -.054*transfer*gait+.017*idle*sin(slow*.5))
  head.rotation.set(-.026+.023*sin(slow*.74)-.093*run*gait,.12*idle*sin(slow*.47)-.071*cross*gait,
    .021*sin(slow*.5)-.01*transfer*gait)
  if (style.role==='hero') {
    head.rotation.y += actor.look*(1-.8*actor.gesture)
    head.rotation.x += actor.nod
  }
  if(style.social)converse(actor,time)
  if (style.role==='ladyClock'||style.role==='watch')head.rotation.x-=.166
  if (style.role==='barber')head.rotation.x+=.211
  const relaxed = style.role==='hero'||style.role==='watch'||style.role==='sentinel'
  const pocket = relaxed ? idle*(1-actor.gesture) : 0
  if(relaxed) {
    hip.position.x+=.024*pocket
    hip.rotation.z+=.025*pocket
    chest.rotation.z-=.058*pocket
    chest.rotation.y+=.025*pocket
    head.rotation.z+=.034*pocket
    head.rotation.x+=.017*pocket
  }
  bones[rig.skirt].rotation.set(.017*sin(slow),.067*sway,.034*cos(slow*.74))
  const take=fitted?streetPose(actor,time):null
  if(style.walking)stride(actor,run,span,dt,take)
  else for (const s of sides) {
    const leg = rig.legs[s]
    const t = (cycle + (s<0?.5:0)) % 1
    const stance = mix(.53,.323,run)
    const air = clamp((t-stance)/(1-stance))
    const stretch = (t<stance?.5-t/stance:smooth(air)-.5) * span * stance
    const z = mix(-s*.066,stretch,gait)
    const rise = gait * sin(Math.PI*air) * (.113+.18*run) * (1.24-.52*air)
    const down = max(.35,level-.094-rise)
    const d = min(.84696,sqrt(z*z+down*down))
    const knee = Math.acos(clamp((d*d-.426**2-.421**2)/(2*.426*.421),-1,1))
    const theta = -atan2(z,down) - atan2(.421*sin(knee),.426+.421*cos(knee))
    bones[leg.hip].rotation.set(theta,s*(.053+.044*idle),s*.017-.021*gait*transfer)
    bones[leg.knee].rotation.x = knee
    bones[leg.foot].rotation.x = -theta-knee + gait*(.58*sin(air*Math.PI*1.55)*(.53+.45*run))
  }
  for (const s of sides) {
    const arm = rig.arms[s]
    const elbow = bones[arm.lower], shoulder = bones[arm.upper], hand = bones[arm.hand]
    shoulder.rotation.set(.092 + s*cross*(.385+.21*run)*gait+.037*idle*sin(slow),
      s*.045, s*(.064+.043*run+.023*sin(slow)))
    elbow.rotation.set(-.218-.759*run*gait,0,-s*.072)
    hand.rotation.set(.069,0,-s*.056)
    if(take&&style.role!=='hero')streetArm(s,actor,take,shoulder,elbow,hand)
    if(style.role==='hero') {
      // Lift the forearm into a relaxed running guard on the forward
      // swing. The fingers close progressively, with the thumb following.
      const sprint=run*gait,reach=s*cross*gait
      shoulder.rotation.x+=sprint*(.102+.062*reach)
      elbow.rotation.x-=sprint*(.338-.19*reach)
      hand.rotation.y=s*(.031+.118*sprint)
      hand.rotation.x+=sprint*(.046+.073*reach)
    }
    if(style.item && s===(style.item==='lamp'?-1:1)) {
      carry(actor,time,shoulder,elbow,hand)
    } else if(style.role==='sentinel' && s<0) {
      const lower=smooth((sin(.437*time-1.96)-.36)*1.59)
      shoulder.rotation.set(-.9945+.026*sway+.686*lower,-.2398,-.3918-.048*lower)
      elbow.rotation.set(-2.3638+.421*lower,-.08,.6566-.337*lower)
      hand.rotation.set(-.5603-.625*lower,.0632,-.0301)
      head.rotation.x-=.088+.063*lower
      head.rotation.y-=.135*lower
    } else if((style.role==='sentinel'||style.role==='watch') && s>0) {
      shoulder.rotation.set(.231+.016*sway,.102,.326)
      elbow.rotation.set(-.836,-.148,-.714)
      hand.rotation.set(.233,.081,.161)
    } else if(style.role==='barber'&&!actor.down&&!actor.fleeing&&actor.speed<.04) {
      groom(actor,s,time)
    } else if(style.role==='waitress'||style.role==='concierge') {
      const write=smooth((sin(slow*.61)-.32)*2.3)
      shoulder.rotation.x=-.143
      elbow.rotation.set(-1.367-(s<0?.29*write:0),0,-s*.876)
      hand.rotation.set(.149+.165*s,-s*.065,.189)
      if(s<0)head.rotation.x+=.179*write
    } else if (!style.social && style.glass && s===1) {
      const sip = smooth((sin(slow*.41)-.68)*3.2)
      shoulder.rotation.x = -.124-.52*sip
      shoulder.rotation.y = -.28
      elbow.rotation.x = -1.455-.44*sip
      elbow.rotation.z = -.203
      hand.rotation.x = -.115-.132*sip
      head.rotation.x -= .105*sip
    } else if (s<0 && relaxed) {
      shoulder.rotation.x=mix(shoulder.rotation.x,.388+.016*sway,pocket)
      shoulder.rotation.z=mix(shoulder.rotation.z,-.239,pocket)
      elbow.rotation.x=mix(elbow.rotation.x,-1.232,pocket)
      elbow.rotation.z=mix(elbow.rotation.z,.857,pocket)
      hand.rotation.x=mix(hand.rotation.x,.518,pocket)
      hand.rotation.z=mix(hand.rotation.z,-.46,pocket)
    } else if (s<0 && !style.walking) {
      const talk = style.social?actor.speech:smooth((sin(slow*.61)-.1)*1.7)
      shoulder.rotation.x-=talk*(style.social?.247:.38)
      elbow.rotation.x-=talk*(.879+.33*cos(slow*1.75))
      hand.rotation.z+=.47*talk
      shoulder.rotation.z-=.163*talk
      if(style.social) {
        hand.rotation.y+=.197*talk
        elbow.rotation.z+=.41*talk
        elbow.rotation.x-=.136*talk*sin(slow*1.63)
        hand.rotation.x+=.142*talk*sin(slow*1.83)
      }
    }
    if(arm.fingers!==undefined) {
      const relaxed=style.social?.79-.638*(actor.speech??0):1
      const curl=(.235*relaxed+.026*sin(slow*1.363+s)+run*gait*.671)*(1-(s<0?actor.gesture:0))
      bones[arm.fingers].rotation.z=-s*curl
      bones[arm.curl].rotation.z=-s*curl*1.156
      bones[arm.thumb].rotation.set(.581*curl,-s*.139*curl,-s*.381*curl)
    }
    if(s<0&&actor.gesture>0) {
      const tip=actor.gesture
      const pose=(joint,x,y,z)=>joint.rotation.set(
        mix(joint.rotation.x,x,tip),mix(joint.rotation.y,y,tip),mix(joint.rotation.z,z,tip))
      pose(shoulder,-1.236,-.32,-.189)
      pose(elbow,-2.198,-.058,.572)
      pose(hand,-.353,.042,.016)
      head.rotation.x+=tip*.095
    }
  }
  if(style.social)tell(actor)
  if(actor.greeting>0) {
    const reply=smooth((1.81-actor.greeting)/.53)*smooth(actor.greeting/.67)
    const bow=reply*(.53+.47*cos((actor.greeting-.87)*6.03))
    head.rotation.y+=actor.attention*.68*reply
    chest.rotation.y+=actor.attention*.22*reply
    head.rotation.x+=.216*bow
    chest.rotation.x+=.057*bow
  }
  if(style.social&&style.glass)toast(actor,time)
}

function shadowShape() {
  const positions=[], colors=[], indices=[]
  const n=18
  for (let j=0;j<3;j++) {
    for (let i=0;i<n;i++) {
      const a=TAU*i/n, r=[0,.46,1][j]
      positions.push(.52*r*sin(a),.011,.39*r*cos(a))
      colors.push(.001,.001,.005,[.81,.54,0][j])
      if (j===0) continue
      const s=(j-1)*n+i, u=(j-1)*n+(i+1)%n
      indices.push(s,u,s+n,u,u+n,s+n)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4))
  geo.setIndex(indices)
  return geo
}

// Hidden members of the company can have several dozen joints each.
// Cast updates still control local poses. The first frame back in view
// updates the entire rig for the main pass and its reflections.
class Guest extends THREE.SkinnedMesh {
  updateMatrixWorld(force) {
    if (this.visible) super.updateMatrixWorld(force)
  }
}

export function createCast({scene,ink,sound,camera}) {
  const cloth = ink(0xffffff,{lit:1,rim:.83,portrait:true,vertexColors:true,side:THREE.DoubleSide})
  const dinner={lit:1,rim:.86,portrait:true,dance:true,vertexColors:true,side:THREE.DoubleSide}
  const velvet=ink(0xffffff,dinner)
  const holiday=ink(0xffffff,{lit:1,rim:.927,portrait:true,celebrant:true,vertexColors:true,side:THREE.DoubleSide})
  const glassware=ink(0xffffff,{lit:.083,rim:.22,emissive:.92,metal:.212,vertexColors:true,side:THREE.DoubleSide})
  const satin=ink(0xffffff,{...dinner,carmine:true})
  const brass = ink(0xffffff,{lit:.65,rim:.64,metal:.92,instrument:true,vertexColors:true,side:THREE.DoubleSide})
  const pigment = ink(0xffffff,{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide})
  const studio=art?atelier({scene,ink,brass}):null
  const stream=castStream(scene)
  const cache = new Map(), actors = []
  const shadows = new THREE.InstancedMesh(shadowShape(),pigment,192)
  shadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  shadows.frustumCulled = false
  shadows.count = 0
  shadows.name = 'Footlights • contact shadows'
  scene.add(shadows)
  let player
  const mat = new THREE.Matrix4()
  const extent=new THREE.Vector3()
  // In the foreground keep the narrow contact shadow under the
  // planted shoe, even when one foot is still below the kerb.
  function shoeShadows(actor,count,fade){
    const {position:p,mesh,steps}=actor,yaw=mesh.rotation.y
    const c=cos(yaw),s=sin(yaw)
    for(const side of sides){
      const step=steps[side]
      if(step.road===undefined||count>=shadows.instanceMatrix.count)continue
      const weight=fade*(1-smooth((step.up+step.lift)/.057))
      if(!(weight>.05))continue
      const pitch=step.pitch,turn=yaw+step.facing
      const toe=smooth(pitch/.44),heel=smooth(-pitch/.16)
      const offset=.042+.094*toe-.074*heel
      const x=step.end.x*mesh.scale.x,z=step.end.z*mesh.scale.z
      mat.makeRotationY(turn).scale(extent.set(.215*weight,1,(.493-.251*toe-.29*heel)*weight))
      mat.setPosition(p.x+c*x+s*z+sin(turn)*offset,step.road-.004,p.z-s*x+c*z+cos(turn)*offset)
      shadows.setMatrixAt(count++,mat)
    }
    return count
  }
  function add(opts,x,y,z,yaw=0) {
    const style=describe(opts), rig=rigging(style)
    const key = JSON.stringify([style.role,style.variant,style.hat,style.blonde,style.detail,style.glass,style.overcoat,style.seat,style.item,style.social,style.gala,style.celebrant,style.side,style.officer,style.loosePages,style.railDress])
    if (!cache.has(key)) cache.set(key,sculpt(style,rig))
    const close=cache.get(key)
    let far=null
    if(style.street&&!style.terminal) {
      const distant=key+'-avenue'
      if(!cache.has(distant))cache.set(distant,silhouette(style,rig))
      far=cache.get(distant)
    }
    const costume=style.celebrant?(style.glass?[holiday,glassware]:holiday):style.club?cloth:
      style.dance?(style.woman?[velvet,satin]:velvet):style.sax?[cloth,brass]:cloth
    // The player can still cast a shadow in a first-person view.
    const Body = style.role === 'hero' ? THREE.SkinnedMesh : Guest
    const mesh = new Body(close,costume)
    if(style.dance&&style.woman) {
      close.attributes.position.setUsage(THREE.DynamicDrawUsage)
      close.attributes.normal.setUsage(THREE.DynamicDrawUsage)
    }
    mesh.name = 'Nocturne • '+style.role
    mesh.add(rig.bones[0])
    const Skeleton=Body===Guest?CompanyRig:THREE.Skeleton
    mesh.bind(new Skeleton(rig.bones))
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,1,.06),1.24)
    mesh.position.set(x,y,z)
    mesh.rotation.y = yaw
    const size = style.size ?? 1
    mesh.scale.set(size*(style.build??1),size,size)
    scene.add(mesh)
    const actor = {
      mesh, rig, style, close, far, bones:rig.bones, speed:0, walk:0, stride:0, look:0, nod:0, gesture:0,
      greeting:0,attention:0,
      seed:opts.seed??actors.length*2.397, active:true, debt:0, position:mesh.position
    }
    if(style.role==='pianist')actor.scoreKeys=Array(6).fill(-1)
    if(style.role==='hero')player=actor
    actors.push(actor)
    articulate(actor,0,0)
    if(art)fitCompany(actor,scene,ink)
    studio?.fit(actor)
    return actor
  }
  function bystander(hero,city) {
    const p=hero.position,yaw=hero.mesh.rotation.y
    let closest=null,range=3.04**2
    for (const a of actors) {
      if(a.officer||!a.active||a===hero||a.down||a.fleeing||a.coachTransfer||a.style.dance||a.style.seat||a.style.bar||a.style.sax||a.style.role==='sentinel'||
        a.style.role==='barber'||a.style.role==='dancer'||a.style.role==='partner'||a.style.role==='pianist')continue
      const q=a.position
      if(abs(p.y-q.y)>.28)continue
      const x=q.x-p.x,z=q.z-p.z,d=x*x+z*z
      if(d>range || sin(yaw)*x+cos(yaw)*z<-.07)continue
      if(!city.canWalk(p.x+.5*x,p.y,p.z+.5*z,.07))continue
      closest=a
      range=d
    }
    return closest
  }
  function salute(hero,city) {
    const a=bystander(hero,city)
    if(!a)return
    const turn=atan2(hero.position.x-a.position.x,hero.position.z-a.position.z)
    a.attention=clamp(angle(a.mesh.rotation.y,turn,1)-a.mesh.rotation.y,-.97,.97)
    a.greeting=1.81
  }
  let audible=0
  function update(dt,time,eye) {
    house.drawPromenade?.()
    let count=0,stepper=null,closest=8.06**2
    audible=max(0,audible-dt)
    const range=detailRange(camera)
    const shoulder=eye&&eye.y<2.31&&player?.active&&
      (eye.x-player.position.x)**2+(eye.z-player.position.z)**2>.37
    // The player body is hidden at the eye line in first person. Keep
    // close pavement sounds there, but not in a cab or on a tram seat.
    const listener=eye?.y<2.59&&player&&(player.active||(
      abs(eye.y-player.position.y-1.652)<.029&&
      (eye.x-player.position.x)**2+(eye.z-player.position.z)**2<.014))
    const score=eye?.y>50?sound?.performance:null
    for (const a of actors) {
      if(a.greeting>0) {
        a.greeting=max(0,a.greeting-dt)
        if(a.style.hat && !a.style.walking)a.gesture=smooth((1.48-a.greeting)/.48)*smooth(a.greeting/.53)
      }
      const d=eye ? a.position.distanceToSquared(eye) : 0
      a.mesh.visible = a.active && d<(a.style.liner?132*132:65*65)
      if(a.style.street&&(a.restoreForeground||shoulder&&d<31)) {
        const solid=a.down||a.coachTransfer
        foreground(a,player,camera,eye,solid?0:dt,!solid&&a.mesh.visible&&shoulder&&d<31)
      }
      if (!a.mesh.visible) {
        if(a.style.role==='hero')articulate(a,time,dt,score)
        if(a.figure)perform(a,time,score,dt)
        continue
      }
      if(a.far) {
        const edge=range*(a.companyRange??1)
        if(d>edge*edge)a.mesh.geometry=a.far
        else if(d<(edge-1.4)**2)a.mesh.geometry=a.close
      }
      if(a.style.dance&&!a.style.club)continue
      a.debt += dt
      if (d<14*14 || a.style.liner&&d<86*86 || a.style.celebrant && (d<24*24 || a.celebrating>0) || a.debt >= (d<32*32?.049:.117)) {
        const heel=Math.floor(a.walk*2)
        articulate(a,time,a.debt,score)
        if(!audible&&dt>0&&a.style.street&&a.style.walking&&listener&&
          d<closest&&a.stride>.87&&a.speed>.53&&Math.floor(a.walk*2)>heel){
          stepper=a;closest=d
        }
        if(a.figure)perform(a,time,score,a.debt)
        a.debt=0
      }
      if (d<40*40 && count<shadows.instanceMatrix.count) {
        mat.makeRotationY(a.mesh.rotation.y).setPosition(a.position)
        shadows.setMatrixAt(count++,mat)
        if(a.collapse&&a.fateShade)count=a.fateShade(shadows,count,mat)
        if(d<14*14&&a.style.street&&a.style.walking&&a.pace&&a.steps&&!a.down&&!a.coachTransfer)
          count=shoeShadows(a,count,smooth((196-d)/99))
        if(a.coachTransfer?.shade)count=a.coachTransfer.shade(a,shadows,count,mat)
      }
    }
    if(stepper) {
      // Resolve the nearest heel at the same point as its wet reflection.
      const foot=stepper.rig.legs[Math.floor(2*stepper.walk)%2?-1:1]
      stepper.bones[foot.foot].getWorldPosition(patch)
      sound?.play?.(stepper.style.woman?'heels':'oxfords',patch.x,patch.y,patch.z)
      audible=.203
    }
    shadows.count=count
    shadows.instanceMatrix.needsUpdate=true
  }
  const soles=[],ball=new THREE.Sphere(new THREE.Vector3(),.69)
  const clip=new THREE.Frustum(),projection=new THREE.Matrix4(),patch=new THREE.Vector3()
  // Nearest pairs of sole samples for short reflections at street level.
  // Both the painted shoes and the fitted footwear report actual height
  // so a toe can just touch while the heel has already lifted.
  function contacts(out,limit=8,hidden=null) {
    clip.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    soles.length=0
    for(const a of actors) {
      if(a===hidden||!a.active||!a.mesh.visible||a.style.seat||a.style.role==='pianist')continue
      const d=a.position.distanceToSquared(camera.position)
      if(d>32*32)continue
      ball.center.copy(a.position)
      ball.center.y+=.129
      if(!clip.intersectsSphere(ball))continue
      a.soleDistance=d
      soles.push(a)
    }
    soles.sort((a,b)=>a.soleDistance-b.soleDistance)
    const count=min(soles.length,limit,Math.floor(out.length/12))
    let base=0
    for(let i=0;i<count;i++) {
      const a=soles[i]
      for(const s of [1,-1]) {
        const key=s===1?'L':'R'
        const joint=a.figure?.b['Shoe'+key]
        const node=joint?.node??a.bones[a.rig.legs[s].foot]
        node.updateWorldMatrix(true,false)
        const heel=joint?.rest.y??.087
        const turn=joint?(a.style.role==='hero'?.027:a.style.woman?.004:.012):.007
        const cap=joint?(a.style.woman?.122:.14):.147
        patch.set(s*turn,-heel+(joint?.004:.012),cap).applyMatrix4(node.matrixWorld).toArray(out,base)
        patch.set(-s*turn*.31,-heel+.001,-.04).applyMatrix4(node.matrixWorld).toArray(out,base+3)
        base+=6
      }
    }
    return count
  }
  const house={scene,ink,camera,cloth,sound,release:[]}
  function dispose() {
    stream.dispose()
    for(const cleanup of house.release)cleanup()
    house.release.length=0
    if(art)disposeCompany(scene)
    studio?.dispose()
    for (const actor of actors) {
      scene.remove(actor.mesh)
      actor.mesh.skeleton.dispose()
    }
    for (const geo of cache.values()) geo.dispose()
    scene.remove(shadows)
    shadows.geometry.dispose()
    shadows.dispose()
    actors.length=0
    cache.clear()
  }
  function ready(eye) {
    if(eye)stream.focus(eye)
    const fittings=Promise.all(actors.filter(a=>a.fitting&&(!eye||nearCast(a,eye))).map(a=>a.fitting))
    if(eye)return fittings
    return fittings.then(result=>{
      // Wait for the whole company. Several guests may still need a shared
      // fallback while a costume loads or if a file cannot be decoded.
      const used=new Set()
      for(const a of actors){
        used.add(a.close)
        used.add(a.far)
        used.add(a.mesh.geometry)
        used.add(a.steps?.geo)
      }
      for(const [key,surface] of cache)if(!used.has(surface)){
        cache.delete(key)
        surface.dispose()
      }
      return result
    })
  }
  function appear() {stream.appear()}
  return {add,actors,update,dispose,bystander,salute,contacts,ready,appear,house}
}
