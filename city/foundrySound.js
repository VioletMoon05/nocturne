// A composite made for this room. Two continuous beds have half a second
// of cyclic lead-in on either side of their joins. The remaining four cuts
// are the trunnion stop, chain, steam release and pawl.
const reel=new URL('../assets/cupola.mp3',import.meta.url).href
const tau=Math.PI*2
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
const travel=t=>.5+.5*Math.sin(.617*t)
const heat=t=>ease((travel(t)-.186)/.261)

function machine(bus,buffer){
  const audio=bus.context
  const vent=audio.createBiquadFilter(),volume=audio.createGain()
  vent.type='lowpass'
  vent.Q.value=-1.5
  vent.frequency.value=2150
  volume.gain.value=0
  vent.connect(volume)
  volume.connect(bus)
  const voices=new Set()
  function voice(from,length,rate,gain,pan,loop=false){
    const source=audio.createBufferSource(),level=audio.createGain(),side=audio.createStereoPanner()
    source.buffer=buffer
    source.playbackRate.value=rate
    level.gain.value=gain
    side.pan.value=pan
    source.connect(level)
    level.connect(side)
    side.connect(vent)
    voices.add(source)
    source.onended=()=>{
      source.disconnect()
      level.disconnect()
      side.disconnect()
      voices.delete(source)
      if(!voices.size){vent.disconnect();volume.disconnect()}
    }
    if(loop){
      source.loop=true
      source.loopStart=from
      source.loopEnd=from+length
      source.start(0,from)
    }else source.start(0,from,length)
    return {level:level.gain,pan:side.pan}
  }
  const fire=voice(.5,9,.981,.08,0,true)
  const stream=voice(10.5,12,1.021,0,0,true)
  let last=-10
  return {
    update(t,inside,reach,azimuth) {
      const now=audio.currentTime
      const change=(param,v,lag=.069)=>param.setTargetAtTime(v,now,lag)
      change(volume.gain,reach,.106)
      change(vent.frequency,761+inside*6581)
      change(fire.pan,azimuth(0)*.46)
      change(fire.level,.075+.007*Math.sin(.916*t*6))
      change(stream.pan,azimuth(-.81))
      // Follow the simulation clock even when arriving halfway through a
      // cycle. The hiss cannot precede the fluid reaching the mould.
      const flow=heat(t-.388)
      change(stream.level,flow*(.111+.007*Math.sin(t*11.43)),flow>.37?.049:.148)
      if(t>last&&t-last<.225){
        const a=travel(last),b=travel(t),up=b>a
        const trip=point=>(a<point)!==(b<point)
        if(trip(up?.025:.727))voice(25,2.49,up?1.124:.926,.053,azimuth(1.55))
        if(trip(up?.656:.062))voice(23,1.88,up?.968:.817,.073,azimuth(1.55))
        if(heat(last-.388)<.064&&flow>=.064)voice(27.6,1.99,.941,.073,azimuth(-.81))
        // Six spokes on each flywheel. Alternate the detents across the bay.
        const step=Math.floor(t*.916*6/tau)
        if(step!==Math.floor(last*.916*6/tau)){
          const side=step%2?1:-1
          voice(29.85,.51,.76+.113*side+.051*Math.sin(step),.024+.009*Math.cos(step*1.241),azimuth(side*6.481))
        }
      }
      last=t
    },
    close(){
      const now=audio.currentTime
      volume.gain.setTargetAtTime(0,now,.028)
      for(const source of voices)source.stop(now+.175)
    }
  }
}

export function foundrySound(ctx,X,Z) {
  let buffer,requested=false,mix
  const axis=ctx.camera.matrixWorld.elements
  const eye=ctx.camera.position
  const azimuth=x=>{
    const dx=X+x-eye.x,dz=Z+1.49-eye.z
    return .74*(axis[0]*dx+axis[2]*dz)/Math.max(3,Math.hypot(dx,dz))
  }
  return t=>{
    const x=Math.abs(eye.x-X),z=eye.z-Z
    const bus=ctx.sound?.effectsBus
    if(!bus?.context||bus.context.state==='closed')return
    if(ctx.sound.state!=='playing'||x>22||z<3||z>32||eye.y>13){
      if(mix){mix.close();mix=null}
      return
    }
    if(!requested){
      requested=true
      fetch(reel).then(r=>r.ok?r.arrayBuffer():null)
        .then(bytes=>bytes&&bus.context.state!=='closed'?bus.context.decodeAudioData(bytes):null)
        .then(data=>{buffer=data}).catch(()=>{})
    }
    if(!buffer||bus.context.state!=='running')return
    const cover=ease((20-x)/11)*ease((11-eye.y)/6)*ease((z-3)/2)
    const inside=cover*ease((16.52-z)/4.72)
    const doorway=cover*ease((30-z)/17)*ease((13-x)/10)
    const reach=Math.max(inside,.677*doorway)
    if(reach>.001){
      mix??=machine(bus,buffer)
      mix.update(t,inside,reach,azimuth)
    }else if(mix){mix.close();mix=null}
  }
}
