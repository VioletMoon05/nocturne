// A small real-time jazz accompanist. Its only inputs are the pianist's
// note numbers, their onset times and the swing clock. All times in seconds.
import { beat } from './score.js'

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const pc=n=>((n%12)+12)%12
const roots=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']
const colors=[
  {name:'m9',notes:[0,3,7,10,2]},
  {name:'maj9',notes:[0,4,7,11,2]},
  {name:'13',notes:[0,4,7,10,9]},
  {name:'m7♭5',notes:[0,3,6,10,5]}
]
const home=[1,1,0,1,0,1,0,2,1,0,1,3]
const shapes=roots.flatMap((name,root)=>colors.map(({name:suffix,notes},quality)=>({
  name:name+suffix,root,quality,tones:notes.map(x=>pc(x+root)),bass:29+pc(root-29)
})))
const opening=shapes[8] // D minor

// Find the best fit for the latest voicing. The bass of a simultaneously
// played chord matters more than an older melodic passing tone. In a tie,
// prefer staying with the same band harmony, then the key of the club tune.
function harmony(events,current,t) {
  const onset=events.at(-1).time
  let lowest=108, simultaneous=0
  for(let i=events.length-1;i>=0 && onset-events[i].time<.091;i--) {
    lowest=Math.min(lowest,events[i].key)
    simultaneous++
  }
  let best=current, high=-Infinity
  for(const candidate of shapes) {
    let fit=candidate===current?1.33:0
    if(candidate.quality===home[candidate.root])fit+=.73
    if(simultaneous>1 && candidate.root===pc(lowest))fit+=1.44
    // A passing fourth is a gentle extension. Don't imply a diminished
    // fifth unless someone has actually played it.
    if(candidate.quality===3 && !events.some(e=>t-e.time<2.1 && pc(e.key-candidate.root)===6))
      fit-=4.6
    for(let i=events.length-1;i>=0;i--) {
      const e=events[i]
      if(t-e.time>3.6)break
      const degree=candidate.tones.indexOf(pc(e.key))
      const extension=pc(e.key-candidate.root)
      const value=degree>=0?[4.38,3.69,3.14,2.63,1.46][degree]
        : [2,5,9].includes(extension)?.18:-2.7
      fit+=value*Math.exp((e.time-onset)*1.04)*(.74+.26*e.velocity)
    }
    if(fit>high){high=fit;best=candidate}
  }
  return best
}

function closeTone(shape,target,avoid) {
  let high=-Infinity,result=62
  for(let key=57;key<=72;key++) {
    const degree=shape.tones.indexOf(pc(key))
    if(degree<0)continue
    const score=-(Math.abs(key-target)+(key===avoid?3:0))+.55*(degree===1||degree===3)
    if(score>high){high=score;result=key}
  }
  return result
}

// Group chords into single attacks. An answer borrows the spacing and
// contour of the last few attacks, moving to the nearest chord tones.
function answer(events,shape,start) {
  const attacks=[]
  for(let i=events.length-1;i>=0 && attacks.length<4;i--) {
    const hit=events[i], prior=attacks[0]
    if(prior && prior.time-hit.time>1.85)break
    if(prior && prior.time-hit.time<.084) prior.key=Math.max(prior.key,hit.key)
    else attacks.unshift({key:hit.key,time:hit.time})
  }
  const phrase=[]
  const span=attacks[0].key-attacks.at(-1).key
  const low=clamp(60+span*.65,58,66)
  let entrance=attacks[0].key+3
  while(entrance>low+11)entrance-=12
  while(entrance<low)entrance+=12
  if(entrance>74)entrance-=12
  let last=0,at=start
  for(let i=0;i<attacks.length;i++) {
    const first=i===0, final=i===attacks.length-1
    const a=attacks[i]
    const step=final?.99:clamp(Math.round(3*(attacks[i+1].time-a.time)/beat)/3,1/3,4/3)
    const target=first ? entrance
      : last+clamp(a.key-attacks[i-1].key,-6,6)
    const key=closeTone(shape,final?target-2:target,last)
    phrase.push({at,voice:'tenor',key,length:step*beat*(final?1.13:.86),
      gain:final?.080:.067,bend:first?-64:final?-28:-12})
    at+=step*beat
    last=key
  }
  return phrase
}

export function createAccompanist() {
  const guides=new Float32Array(128)
  let chord, events, reply, downbeat, next, last, heard, energy, responses, strikes
  function choose(c) {
    chord=c
    guides.fill(0)
    for(let i=0;i<4;i++) {
      const midi=60+c.tones[i]
      guides[midi]=i?.69:1
    }
  }
  function reset(t) {
    events=[];reply=[];downbeat=t+.18;next=0;last=-100
    heard=false;energy=0;responses=strikes=0
    choose(opening)
  }
  reset(0)
  function strike(key,t,velocity=1) {
    const gap=t-last
    // After a long rest the first note cues a new downbeat.
    if(gap>beat*6) {events.length=0;downbeat=t+.116;next=0;energy=0}
    if(gap>.065)energy=clamp(energy*Math.exp(-gap*.81)+.27,0,1)
    events.push({time:t,key,velocity})
    if(events.length>28)events.shift()
    choose(harmony(events,chord,t))
    ++strikes
    last=t
    heard=false
    reply.length=0
  }
  function pulse(t,held,play) {
    const gap=t-last
    const strength=energy*Math.exp(-gap*.53)
    // Swing eighths. The player hears their actual timing. Only the
    // accompaniment snaps to this grid, with a short audio lookahead.
    const look=t+.069
    if(t-downbeat-next*.5*beat>beat)next=Math.max(0,2*Math.floor((t-downbeat)/beat))
    for(;;) {
      const n=Math.floor(next/2),off=next%2
      const at=downbeat+(n+(off?2/3:0))*beat
      if(at>look)break
      next++
      if(at<t-.072 || gap>beat*7)continue
      const bar=n%4
      if(!off) {
        const root=chord.bass
        const fifth=pc(chord.tones[2]-root)
        if(!(bar%2))play({at,voice:'bass',key:bar===0?root:root+fifth-(root>36?12:0),
          gain:.108+.027*strength,length:beat*(1.44-.57*strength)})
        else if(strength>.54) {
          const degree=chord.tones[bar===1?1:3]
          play({at,voice:'bass',key:31+pc(degree-31),gain:.081,length:.52})
        }
        play({at,voice:'brush',key:bar%2?65:58,gain:.009+.014*strength,length:.48})
        if(bar%2)play({at,voice:'ride',key:60,gain:.008+.006*strength,length:.57})
        else play({at,voice:'kick',key:44,gain:.023,length:.13})
      } else if(n%2 && strength>.16) {
        play({at,voice:'ride',key:58,gain:.006+.005*strength,length:.17})
      }
    }
    // Wait for air at the end of the phrase. A held chord can invite a
    // response too. New input cancels the remaining unsounded notes.
    const chordAttack=events.length>1&&last-events.at(-2).time<.084
    if(events.length&&!heard&&gap>(held?1.35:.58+.30*energy+(chordAttack?.23:0))) {
      heard=true
      const cursor=(t-downbeat)/beat
      let start=downbeat+Math.ceil(cursor*3)/3*beat
      if(start-t>.18)start=t+.046
      reply=answer(events,chord,start)
    }
    while(reply.length&&reply[0].at<=look) {
      const note=reply.shift()
      if(note.at>=t-.105){responses++;play(note)}
    }
  }
  return {
    reset,strike,pulse,guides,
    beatAt:t=>Math.max(0,(t-downbeat)/beat),
    get chord(){return chord.name},
    get strikes(){return strikes},
    get responses(){return responses}
  }
}
