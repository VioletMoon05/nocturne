import { beat } from './score.js'
import { celebration } from './celebration.js'
import { midnightScore } from './twelve.js'

const sources=import.meta.glob('../assets/*.mp3',{eager:true,query:'?url',import:'default'})
const offsets={twelve:.2,ember:.19,skyrocket:.108,salute:.148,cheers:.23,coupe:.085,crystal:.08}
const place={piano:.282,tenor:-.128,bow:-.249,bass:-.051,vibes:.389,brush:.229,ride:.148,kick:0,tick:0,ratchet:.093}
const clamp=t=>Math.max(0,Math.min(1,t))

// A short instrumental coda follows the same playhead as the master clock.
// Natural recordings retain their original room and stereo width. The
// distant booms travel from each flower to the moving camera in real time.
export function createReprise(camera,{gain,stereo,playNote,hold}) {
  const buffers=new Map()
  const request=new AbortController()
  const music=midnightScore(),cues=[]
  let band,effects,tracks,loading,edition=-1,beatIndex=0,hit=0,played=0,lastTime=-1
  function cue(file,pulse,point,volume,rate=1,kind='far') {
    cues.push({file,time:pulse*beat,volume,rate,point,kind})
  }
  for(let i=0;i<12;i++) {
    cue('twelve',4*(i+1),[84.17,97.56,.58],i===0?.461:i===11?.311:.166+.043*Math.sin(i*2.),
       1.+.00156*Math.sin(i*1.18),'chime')
  }
  cue('coupe',24,[90.66,97.5,-1.59],.534,1,'glass')
  cue('crystal',40,[89,97.44,-6.9],.599,1,'glass')
  cue('cheers',24.27,[88.86,97.52,-3.36],.183,1,'crowd')
  for(const event of celebration) {
    const {pulse,point,shape,r}=event
    // A large sound rolls across the roofs. A fan or series of three
    // ornaments shares one quick, naturally reverberant distant answer.
    if(shape==='fan'||shape==='palm') {
      if([10,16,28,43,46.5].includes(pulse))cue('salute',pulse,point,.189,1.018)
    } else if(shape==='willow'||shape==='cascade'||shape==='sun') {
      if(pulse===48.42)continue
      cue('ember',pulse,point,.493+.072*Math.sin(pulse),.961+.07*Math.cos(pulse))
    } else if(shape==='crown') {
      cue('salute',pulse,point,.271,1.06+.062*Math.sin(pulse))
    } else if(r<20) {
      if(pulse===24.45)cue('salute',pulse,point,.187,.934)
    } else cue('skyrocket',pulse,point,.194,.855+.169*Math.cos(pulse))
  }
  cues.sort((a,b)=>a.time-b.time)

  async function prepare(ctx) {
    for(const file of Object.keys(offsets)) {
      if(request.signal.aborted)return
      try {
        const url=sources['../assets/'+file+'.mp3']
        const reply=await fetch(url,{signal:request.signal})
        if(!reply.ok)continue
        const sample=await ctx.decodeAudioData(await reply.arrayBuffer())
        if(!request.signal.aborted)buffers.set(file,sample)
      } catch {
        // The band remains audible even if a particular MP3 cannot decode.
      }
    }
  }
  function close(hard=false) {
    if(!band)return
    for(const voice of [band,effects]) {
      const t=voice.context.currentTime
      if(hard||voice.context.state!=='running')voice.disconnect()
      else {
        hold(voice.gain,t)
        voice.gain.linearRampToValueAtTime(0,t+.089)
      }
    }
    lastTime=-1
    band=effects=tracks=null
  }
  function open(ctx,bus,clock) {
    close()
    if(!loading)loading=prepare(ctx)
    band=gain(ctx,bus.acoustics,0)
    effects=gain(ctx,bus.effects,0)
    tracks={}
    for(const [id,pan] of Object.entries(place))tracks[id]=stereo(ctx,band,pan)
    edition=clock.edition
    beatIndex=hit=played=0
    for(const cue of cues)cue.done=false
  }
  function play(ctx,bank,cue,at,late,d,side) {
    const {file,kind,rate}=cue
    const record=buffers.get(file)
    const level=cue.volume*(kind==='glass'||kind==='crowd'?clamp((26-d)/19)**1.32:
      kind==='chime'?.64+.36*clamp((70-d)/60):Math.min(1.14,1.16/(.517+d*.00261)))
    if(level<.001)return
    if(record) {
      const offset=late*rate
      if(record.duration-offset<.064)return
      const source=ctx.createBufferSource()
      source.buffer=record
      source.playbackRate.value=rate
      const vol=gain(ctx,stereo(ctx,effects,side*(kind==='chime'?.135:.574)),0)
      vol.gain.setValueAtTime(0,at)
      vol.gain.linearRampToValueAtTime(level,at+(late>.064?.087:.009))
      source.connect(vol)
      source.start(at,offset)
      played++
    } else if(kind==='chime') {
      playNote(ctx,effects,bank,{voice:'vibes',key:58,length:2.47,gain:.088},at+.18)
    }
  }
  function update(ctx,bus,bank,clock,level) {
    if(!clock?.active||level<.001) {close();return}
    if(ctx.state!=='running')return
    const t=clock.time,now=ctx.currentTime
    const fresh=!band||edition!==clock.edition||t<lastTime-.062||t>lastTime+.71
    if(fresh)open(ctx,bus,clock)
    lastTime=t
    const fade=clamp((clock.duration-t)/1.792)
    const bed=clamp((clock.duration-t)/.876)
    band.gain.setTargetAtTime(level*fade*1.12,now,.058)
    effects.gain.setTargetAtTime(level*bed,now,.046)
    const latency=Math.min(.13,ctx.outputLatency||.016)
    while(beatIndex<music.length&&music[beatIndex].start<t+.193) {
      const event=music[beatIndex++],late=Math.max(0,t-event.start)
      if(late>.074&&(!fresh||event.length-late<.39))continue
      const voice=late>.074?{...event,length:event.length-late,gain:event.gain*.77}:event
      playNote(ctx,tracks[voice.voice],bank,voice,now+Math.max(.004,event.start-t-latency))
    }
    const {x,y,z}=camera.position,e=camera.matrixWorld.elements
    for(const cue of cues) {
      if(cue.done)continue
      if(cue.time>t+.56)break
      const dx=cue.point[0]-x,dy=cue.point[1]-y,dz=cue.point[2]-z
      const d=Math.hypot(dx,dy,dz)
      const side=(dx*e[0]+dy*e[1]+dz*e[2])/Math.max(5,d)
      const when=cue.time-offsets[cue.file]/cue.rate+(cue.kind==='far'?Math.min(1.12,d/343):0)
      if(when>t+.186)continue
      cue.done=true
      const late=Math.max(0,t-when)
      if(late>(cue.kind==='chime'?3.91:.638))continue
      hit++
      play(ctx,bank,cue,now+Math.max(.003,when-t-latency),late,d,side)
    }
  }
  function report() {
    return band?{edition,notes:beatIndex,hit,played,recordings:buffers.size}:null
  }
  function dispose() {
    request.abort()
    buffers.clear()
    close(true)
  }
  return {update,close,dispose,report}
}
