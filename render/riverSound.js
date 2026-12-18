import { bridgeZ } from '../city/river.js'

const files=import.meta.glob('../assets/river/*.mp3',{eager:true,query:'?url',import:'default'})
const clamp=x=>Math.min(1,Math.max(0,x))
const tracks=['idle','cruise','lap','foam']

// The motor is the sum of its uneven firing at idle and a smooth note
// under load. The two water recordings retain their original stereo image.
// The archive stays asleep unless the listener visits the waterfront.
export function createRiverSound(camera,{gain,stereo}) {
  const abort=new AbortController()
  const clips={},loops={},singles=new Set()
  let ctx,dry,reflection,engine,closed=false,errors=0,start=-20,horn=-20,live=false
  let motor=0,wave=0,under=0,arrival=0
  function open(context,destination) {
    if(ctx||closed)return
    ctx=context
    dry=gain(ctx,destination,0)
    engine=ctx.createBiquadFilter()
    engine.type='lowpass'
    engine.frequency.value=3120
    engine.Q.value=-1.7
    engine.connect(dry)
    // Two short, unequal reflections from the ironwork and masonry.
    // Delay the same motor as the one being played so revs carry through.
    reflection=gain(ctx,dry,0)
    for(const [offset,pan,level] of [[.043,-.72,.73],[.081,.66,.51]]) {
      const side=stereo(ctx,reflection,pan)
      const path=ctx.createDelay(.16)
      path.delayTime.value=offset
      engine.connect(path)
      path.connect(gain(ctx,side,level))
    }
    for(const [path,url] of Object.entries(files)) {
      const id=path.slice(path.lastIndexOf('/')+1,-4)
      fetch(url,{signal:abort.signal})
        .then(r=>{ if(!r.ok)throw Error(r.statusText);return r.arrayBuffer() })
        .then(data=>ctx.decodeAudioData(data))
        .then(buffer=>{
          if(closed||ctx.state==='closed')return
          clips[id]=buffer
          if(live && tracks.includes(id))loop(id)
        }).catch(()=>{if(!closed)errors++})
    }
  }
  function loop(id) {
    if(!clips[id]||loops[id]||closed)return
    const source=ctx.createBufferSource()
    const water=id==='lap'||id==='foam'
    const pan=water?null:stereo(ctx,engine)
    const level=gain(ctx,pan||dry,0)
    source.loop=true
    source.buffer=clips[id]
    source.connect(level)
    source.start()
    loops[id]={source,level:level.gain,pan:pan?.pan}
  }
  function stop() {
    for(const [name,l] of Object.entries(loops)) {
      l.source.stop()
      l.source.disconnect()
      delete loops[name]
    }
    live=false
  }
  function play(context,destination,id,side) {
    if(closed)return false
    open(context,destination)
    const isHorn=id==='launchHorn'
    const buffer=clips[isHorn?'horn':'start']
    if(!buffer)return false
    const when=ctx.currentTime
    if(isHorn) {
      if(when-horn<.538)return true
      horn=when
    } else {
      if(when-start<1.8)return true
      start=when
    }
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.playbackRate.value=isHorn?1.966:1.153
    const pan=stereo(ctx,engine,(side||0)*.61)
    source.connect(gain(ctx,pan,isHorn?.558:.287))
    singles.add(source)
    source.onended=()=>{source.disconnect();singles.delete(source)}
    source.start(when+.006,isHorn?.084:0)
    return true
  }
  function update(context,destination,state,city,time,vault=0) {
    if(closed)return 0
    const {x,y,z}=camera.position
    const b=state.boat
    const sailing=!!(state.boating&&b?.active&&!b.boarding)
    const pier=sailing?1:clamp((x-181)/34)*clamp((26-y)/23)
    if(!pier&&!live)return 0
    open(context,destination)
    const now=ctx.currentTime
    if(!live) {
      live=true
      arrival=now
      for(const id of tracks)loop(id)
    }
    const set=(p,v,t=.146)=>p.setTargetAtTime(v,now,t)
    set(dry.gain,pier*(1-.796*vault),.081)
    if(!pier&&dry.gain.value<.0001) {
      stop()
      return 0
    }
    const speed=sailing?Math.abs(b.speed||0):0
    const rev=clamp(speed/17.8)
    const throttle=sailing?clamp(Math.abs(b.throttle||0)):0
    const rudder=sailing?Math.abs(b.turn||b.steer||0):0
    const distance=sailing?camera.position.distanceTo(b.position):0
    const power=sailing?.32+.68/(1+.063*Math.max(0,distance-3)):0
    const active=power*clamp((now-start-.735)/.94)
    const nearBridge=Math.abs(z-bridgeZ)
    const openSpan=clamp((city?.bridgeAngle||0)/1.45)
    const steel=clamp(1-Math.min(nearBridge,Math.abs(z+227),Math.abs(z-184))/19)
    under=steel*steel*(3-2*steel)*(nearBridge<19?1-.48*openSpan:1)
    set(reflection.gain,.039+.63*under,.12)
    set(engine.frequency,3640+579*throttle-1630*under,.112)
    const side=sailing?((b.position.x-x)*camera.matrixWorld.elements[0]+(b.position.z-z)*camera.matrixWorld.elements[2])/Math.max(4,distance):0
    const pump=1+Math.sin(time*3.81)*.009+Math.sin(time*8.182)*.005
    const forward=clamp((speed-.4)/13.92)
    motor=active*(.151+.145*rev+.034*throttle)
    wave=power*(.041+.149*forward+.016*rudder)
    const firing=clamp((speed-.16)/5.47)
    const mix=(id,amp,hz,pan=0)=>{
      const lane=loops[id]
      if(!lane)return
      set(lane.level,amp,.134)
      set(lane.source.playbackRate,hz,.113)
      if(lane.pan)set(lane.pan,pan,.091)
    }
    mix('idle',active*(.212-.131*firing-.039*rev),pump*(.802+rev*.611+.112*throttle),.56*side)
    mix('cruise',motor*firing,pump*(.716+.39*rev+.074*throttle),.56*side)
    mix('lap',sailing?.125-.084*forward:.147,.812+.142*forward)
    mix('foam',wave*Math.sqrt(forward),.758+.272*rev+.061*rudder)
    return pier
  }
  function dispose() {
    closed=true
    abort.abort()
    stop()
    for(const s of singles){s.stop();s.disconnect()}
    singles.clear()
    engine?.disconnect()
    dry?.disconnect()
    reflection?.disconnect()
    for(const k of Object.keys(clips))delete clips[k]
  }
  return {play,update,dispose,report(){return {
    loaded:Object.keys(clips).length,errors,live,loops:Object.keys(loops).length,
    motor,wave,under,elapsed:live?ctx.currentTime-arrival:0
  }}}
}
