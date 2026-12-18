import { clamp, cos, damp, max, mix, sin, smooth, TAU, tint } from './form.js'

// The keyboard measures 1.435m, with 52 ivories. Its treble end is north,
// which corresponds to the pianist's right hand (local negative X).
const notes=[0,.5,1,1.5,2,3,3.5,4,4.5,5,5.5,6]
const ivory=midi=>63-(Math.floor(midi/12)*7+notes[midi%12])
const span=.0276
const ends=[.506,.538,.545,.532,.512]
const chord=[1,3,4,3,0,3,2,4,1,2,4,2,1,3,4,3]
const bass=[48,51,55,53,50,48,46,45]
const treble=[68,71,74,72,65,68,69,67,65,69,72,70,67,68,69,71]

export function keyboardJoints(rig, joint) {
  rig.chord=[]
  for(const s of [-1,1]) {
    const arm=rig.arms[s]
    const hand=arm.hand
    arm.digits=[]
    for(let i=0;i<5;i++) {
      const x=s*(.178+(i-2)*.022)
      arm.digits.push(joint('Knuckle.'+(s<0?'R':'L')+i,hand,x,1.271,.458))
    }
    arm.offset=0
    arm.bend=0
    arm.center=s>0?.2346:.1242
    arm.tones=[]
    arm.pressed=Array(5).fill(null)
    arm.targets=new Float32Array(5)
    arm.idle=arm.reach=arm.depth=arm.accent=0
  }
}

// The first-person hands need a continuous silhouette from cuff to fingertip.
// The back of each hand cups the keyboard, with a lower thumb root, a soft
// rise over each knuckle, and no hard colour break where digits meet the palm.
function pianistHand(f,arm,s,c) {
  const wrist=arm.hand
  f.at(wrist)
  const skin=a=>{
    const top=max(0,-cos(a))
    const warm=max(0,cos(a-2.29*s))**5
    const base=tint(c.shade,c.skin,.614+.326*top)
    return tint(base,0xb87465,.114*warm+.027*top)
  }
  const rows=[
    [.342,.199,.033,.027,1.237],[.367,.194,.033,.027,1.244],
    [.383,.189,.033,.026,1.249],[.397,.184,.033,.024,1.254],
    [.414,.18,.037,.022,1.26],[.433,.179,.042,.02,1.266],
    [.448,.18,.044,.017,1.27],[.46,.183,.042,.015,1.272],
    [.469,.184,.038,.012,1.272],[.476,.184,.033,.009,1.272],
    [.48,.184,.026,.003,1.271]
  ]
  f.grid(32,rows.length-1,(a,j)=>{
    const [z,x,w,h,y]=rows[j]
    const u=s*sin(a),top=max(0,-cos(a)),knuckle=smooth((z-.388)/.088)
    const ridge=.0016*cos(12.7*(u-.03))*top*knuckle
    const web=smooth((z-.379)/.036)*smooth((.477-z)/.035)*smooth((-u-.094)/.88)
    return [s*(x+w*u-.0147*web),y-h*cos(a)+ridge-.0031*u*u*knuckle-.0014*web,
      z-(.0098*u*u-.001*u)*knuckle]
  },skin,true,true)

  for(let i=0;i<5;i++) {
    const thumb=i===0
    const bone=arm.digits[i]
    const end=ends[i]
    const nail=tint(c.skin,0xe5a28d,.185)
    const root=[.145,.16,.179,.197,.214][i]
    const base=[.409,.451,.454,.45,.441][i]
    const tip=.178+(i-2)*span
    const size=[1.093,1.014,1,.964,.896][i]
    f.at((x,y,z)=>[wrist,bone,smooth((z-base+.009)/(end-base-.005))])
    const path=[]
    const section=(t,y,r)=>{
      const u=t+.104*sin(Math.PI*t)
      const x=mix(root,tip,u)
      path.push([s*x,y,mix(base,end,t),size*r])
    }
    if(thumb) {
      path.push([s*.174,1.246,.379,.014],[s*.161,1.25,.396,.0165],
        [s*.151,1.253,.411,.0168],[s*.144,1.256,.426,.0166],
        [s*.137,1.26,.445,.014],[s*.132,1.263,.46,.0122],
        [s*.128,1.264,.474,.0117],[s*.125,1.265,.487,.0113])
    } else {
      const tail=i===4
      section(-.19,1.265,.0107)
      section(.014,1.268,.0126)
      section(.142,1.272,.0123)
      section(.252,1.276,.011)
      section(.408,1.279,.01)
      section(.542,1.2815,.0106)
      section(.629,1.281,.0101)
      section(.727,tail?1.276:1.278,.0092)
    }
    const z=thumb?end-.017:end-.014
    path.push([s*tip,thumb?1.264:1.275,z,.0096*size],
      [s*tip,thumb?1.263:1.271,end-.007,.0091*size],
      [s*tip,1.263,end-.001,.0086*size],
      [s*tip,1.254,end+.001,.0081*size],
      [s*tip,1.249,end+.001,.0063*size],
      [s*tip,1.247,end+.001,.0027*size])
    f.sweep(path,.01,(a,j)=>{
      if(j>=9&&j<=11&&cos(a)<-.72)return nail
      const blush=j===2||j===5||j===8?.116:.032
      return tint(skin(a),0xad675b,blush*max(0,-cos(a)))
    },12)
    if(s===1&&i===3) {
      const band=[.282,.299,.37,.387].map((t,j)=>[
        mix(root,tip,t+.104*sin(Math.PI*t)),1.276+.019*(t-.252),mix(base,end,t),j===0||j===3?.0109:.0117])
      f.sweep(band,.011,(a,j)=>tint(0x764730,0xffde93,(j===1?.72:.4)*max(0,cos(a-2.73))),12,false)
    }
  }
}

export function keyboardArms(f,rig,c) {
  for(const s of [-1,1]) {
    const arm=rig.arms[s]
    f.at((x,y,z)=>z<.22?[arm.upper,arm.lower,smooth((z-.044)/.122)]:
      [arm.lower,arm.hand,smooth((z-.179)/.149)])
    const rubber=(a,j)=>tint(c.coat,c.trim,.18*max(0,cos(a-1.21))**5+(j%2)*.045)
    // Shoulder padding falls into a bent elbow. From there the sleeve is
    // bound to a moving wrist so the cuff always touches the pianist's hand.
    f.sweep([[s*.174,1.437,.002,.054],[s*.211,1.409,.014,.079,.088],
      [s*.232,1.326,.049,.073],[s*.253,1.241,.076,.066],
      [s*.259,1.173,.108,.064],[s*.25,1.151,.144,.067],
      [s*.239,1.17,.197,.063],[s*.217,1.217,.302,.052],
      [s*.196,1.241,.358,.05]],.07,rubber,15)
    f.at(arm.hand)
    f.sweep([[s*.199,1.236,.345,.042],[s*.197,1.239,.354,.045],
      [s*.188,1.248,.382,.043],[s*.186,1.25,.387,.043],
      [s*.185,1.251,.389,.039]],.044,
      (a,j)=>tint(0x56516e,0xb0a7bd,(j===3?.9:.61)*max(0,-cos(a))+.116),20)
    for(let i=0;i<3;i++)f.oval(s*(.25+i*.004),1.238-i*.008,.341-i*.017,.005,.006,.006,0xa6784c,7,4)
    pianistHand(f,arm,s,c)
  }
}
// A chord is distributed from thumb to little finger, preserving order even
// for a mixture of raised and flat keys. The palms travel only as far as
// necessary. Fingers spread for an octave and close up for a tight cluster.
function splitChord(rig,levels) {
  const chord=rig.chord
  chord.length=0
  let boundary=0
  for(let n=21;n<=108;n++)if(levels?.[n]>.018) {
    chord.push(n)
    if(n<65)boundary++
  }
  if(!chord.length)return 60
  // Divide at E/F near the centre of the playable octave. Pass one or
  // more notes of an interval too wide for a single palm.
  function cost(from,to) {
    if(to<=from)return 0
    const width=ivory(chord[from])-ivory(chord[to-1])
    return 14*max(0,to-from-5)+4*max(0,width-8.25)+.014*width*width
  }
  let best=Infinity,split=boundary
  for(let n=0;n<=chord.length;n++) {
    const change=Math.abs(n-boundary)
    const value=cost(0,n)+cost(n,chord.length)+.73*change
    if(value<best){best=value;split=n}
  }
  return chord[split]??109
}

function gather(arm,s,levels,dt,split) {
  const {tones,pressed}=arm
  tones.length=0
  for(let n=s===1?split-1:split; s===1?n>=21:n<=108; n-=s) {
    if(!(levels?.[n]>.018))continue
    const u=s*(ivory(n)-25.5)*span
    if(tones.length && u-tones[0].u>.239)continue
    tones.push({n,u,power:levels[n],black:ivory(n)%1!==0})
    if(tones.length===5)break
  }
  pressed.fill(null)
  arm.idle=tones.length?0:arm.idle+dt
  if(!tones.length) {
    if(arm.idle>.94)arm.center=s>0?.2346:.1242
    arm.depth=0
    arm.accent=0
    return
  }
  const first=tones[0],last=tones[tones.length-1]
  const low=last.u-(last.black?.035:.0552)
  const high=first.u+(first.black?.035:.0552)
  const center=low<=high?clamp(arm.center,low,high):(low+high)*.5
  arm.center=clamp(center,-.54,.678)
}

function fingering(arm,thumbLimit) {
  const {tones,pressed,targets}=arm
  if(!tones.length)return
  let next=0
  arm.depth=arm.accent=0
  for(let j=0;j<tones.length;j++) {
    const t=tones[j]
    const rank=clamp(Math.round(2+(t.u-arm.center)/span),next,Math.min(j===0?thumbLimit:4,5-tones.length+j))
    pressed[rank]=t
    targets[rank]=t.u-arm.center
    if(t.black)arm.depth=max(arm.depth,.031+.006*Math.abs(rank-2))
    arm.accent=max(arm.accent,t.power)
    next=rank+1
  }
  // Curl over the exposed fronts when playing a mixed chord. Moving the
  // whole palm forward for a single sharp would hide the shorter fingers.
  if(tones.some(t=>!t.black))arm.depth=arm.depth ? -.008 : -.015
  // The unused fingers fan out between the active ones. This keeps them
  // from passing through a neighbouring finger during a held interval.
  for(let i=0;i<5;i++) {
    if(pressed[i])continue
    let a=i-1,b=i+1
    while(a>=0&&!pressed[a])a--
    while(b<5&&!pressed[b])b++
    targets[i]=a<0?targets[b]-(b-i)*.023:b===5?targets[a]+(i-a)*.023:
      mix(targets[a],targets[b],(i-a)/(b-a))
  }
}

function perform(rig,bones,dt,pulse,jam) {
  const L=rig.arms[1],R=rig.arms[-1]
  const split=splitChord(rig,jam.levels)
  gather(L,1,jam.levels,dt,split)
  gather(R,-1,jam.levels,dt,split)
  // Reserve the inner gap for thumbs. A close two-handed chord moves both
  // palms outward. An idle hand slides aside for a travelling arpeggio.
  let limit=4
  if(L.tones.length && R.tones.length) {
    const a=L.tones[0].u,b=R.tones[0].u
    limit=clamp(Math.floor((a+b-.017)/.046),0,4)
    if(limit===0) {
      L.center=max(L.center,a+.023)
      R.center=max(R.center,b+.023)
    }
    const spread=max(0,.161-L.center-R.center)
    L.center+=spread*.5
    R.center+=spread*.5
  } else if(L.tones.length) {
    R.center=max(R.center,.157-L.center,.161-L.tones[0].u)
  } else if(R.tones.length) {
    L.center=max(L.center,.157-R.center,.161-R.tones[0].u)
  } else if(L.center+R.center<.146) {
    L.center=.2346
    R.center=.1242
  }
  fingering(L,limit)
  fingering(R,limit)
  const travel=damp(44,dt),flex=damp(61,dt)
  for(const s of [-1,1]) {
    const arm=rig.arms[s]
    const upper=bones[arm.upper],lower=bones[arm.lower],hand=bones[arm.hand]
    const offset=s*(arm.center-.178)
    arm.offset=mix(arm.offset,offset,travel)
    arm.reach=mix(arm.reach,arm.depth,travel)
    arm.bend=mix(arm.bend,arm.accent,flex)
    const lift=.035*smooth(Math.abs(offset-arm.offset)/.066)
    // A raised accidental takes the cuff forward as well as upward. Keep
    // the white-note fingertips on the broad, exposed end of the ivory.
    const dy=.007+.002*cos(pulse*.5+s)-.006*arm.bend+.462*max(0,arm.reach)+lift
    upper.quaternion.copy(bones[rig.chest].quaternion).invert()
    upper.position.set(.239*.93*s+arm.offset*.105,1.414-1.14,arm.reach*.08).applyQuaternion(upper.quaternion)
    lower.position.set(.239*.07*s+arm.offset*.34,-.27,arm.reach*.326)
    hand.position.set(arm.offset*.555,-.294+dy,arm.reach*.594)
    for(let i=0;i<5;i++) {
      const joint=bones[arm.digits[i]]
      const note=arm.pressed[i],pressure=note?.power??0
      const dz=ends[i]+.001-.458
      const freeY=.911+.003*sin(pulse*.5+i*.491+s)
      const y=mix(freeY,note?.black ? .889 : .873,pressure)
      const forward=ends[i]+.001+arm.reach*.61
      const z=note?.black ? .588+.01*(1-Math.abs(i-2)*.5) : note ? clamp(ends[i],.521,.538) : forward
      const a=-.079+.321*pressure
      const x=arm.accent?arm.targets[i]-(i-2)*span:0
      const offsetX=s*(.178+(i-2)*.022-.239+clamp(x,-.067,.067))
      const offsetY=.421+y-(.928+dy-.024*cos(a)-dz*sin(a))+lift
      const offsetZ=z-arm.reach+.024*sin(a)-dz*cos(a)
      joint.position.x=mix(joint.position.x,offsetX,flex)
      joint.position.y=mix(joint.position.y,offsetY,flex)
      joint.position.z=mix(joint.position.z,offsetZ,flex)
      joint.rotation.x=mix(joint.rotation.x,a,flex)
    }
  }
}

export function playPiano(actor,dt,beat,score) {
  const {rig,bones,scoreKeys}=actor
  const hips=bones[rig.hip],spine=bones[rig.chest],head=bones[rig.head]
  const pulse=TAU*beat,sway=sin(pulse*.125)
  hips.position.set(0,.598,0)
  spine.rotation.set(.082+.032*sin(pulse*.52),.041*sway,.045*cos(pulse*.25))
  head.rotation.set(.261+.039*cos(pulse)+.036*cos(pulse*.47),.15*sway,-.078*cos(pulse*.25))
  scoreKeys.fill(-1)
  if(actor.jam)perform(rig,bones,dt,pulse,actor.jam)
  const keys=actor.jam?.levels??score?.keys
  if(keys) {
    let n=0
    for(let i=21;i<=108 && n<6;i++)if(keys[i]>.18)scoreKeys[n++]=Math.round(ivory(i))
  }
  for(const s of [-1,1]) {
    const leg=rig.legs[s],arm=rig.arms[s]
    // One heel under the bench, one foot on the damper pedal.
    bones[leg.hip].rotation.set(-1.375,-.068*s,s*.022)
    bones[leg.knee].rotation.x=s<0?1.237:1.647
    bones[leg.foot].rotation.x=s<0?.081+.06*cos(pulse):-.272
    if(actor.jam)continue
    const right=s<0
    const offsetBeat=beat+(right?.17:0)
    const step=Math.floor(offsetBeat*(right?2:1))
    const midi=score?(right?score.rightKey:score.leftKey):
      actor.practice?.(right,step)??(right?treble[step%16]:bass[step%8])
    const center=ivory(midi)
    const strike=score?(right?score.right:score.left):1-(offsetBeat*(right?2:1)%1)
    const key=clamp((center-25.5)*span*s,.099,.392)
    const target=s*(key-.178)
    const reach=damp(17.2,dt)
    arm.offset=mix(arm.offset,target,reach)
    arm.bend=mix(arm.bend,strike,reach)
    const upper=bones[arm.upper],lower=bones[arm.lower],hand=bones[arm.hand]
    upper.quaternion.copy(spine.quaternion).invert()
    upper.position.set(.239*.93*s+arm.offset*.072,1.414-1.14,0).applyQuaternion(upper.quaternion)
    lower.position.set(.239*.07*s+arm.offset*.34,-.27,0)
    hand.position.set(arm.offset*.588,-.294,0)
    hand.position.y=-.294-.005*arm.bend+.003*sin(pulse)
    for(let i=0;i<5;i++) {
      const finger=bones[arm.digits[i]]
      finger.position.set(s*(.178+(i-2)*.022-.239),.421,.458)
      const key=Math.round(center+s*(i-2))
      let strength=0
      if(score?.keys) {
        for(let n=0;n<6;n++)if(scoreKeys[n]===key)strength=max(strength,strike)
      } else {
        const solo=chord[step%16]
        if(right?solo===i:i===0||i===2||i===4)strength=strike
        if(strength>.24)scoreKeys[right?3:Math.round(i*.5)]=key
      }
      finger.rotation.x=mix(finger.rotation.x,-.062+.304*strength,damp(33,dt))
    }
  }
}
