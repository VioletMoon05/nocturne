// Idle and load are continuous recorded layers. The automatic box has a
// different shift point on the way down. Pitch follows the driven wheels,
// whereas water and scrub follow the speed of the body over the paving.
export function motorBed({keep,gain,read,sources}){
  const clips=['low','power','rubber'], layers=new Map()
  const clamp=x=>Math.min(1,Math.max(0,x))
  const tuning=[1,.928,1.112,.866]
  let primed=false,gear=0,lastShift=0,last=0,blend=0,slip=0,enabled=false
  function update(ctx,bus,state){
    const now=ctx.currentTime
    if(!primed&&(state.driving||state.transfer)){
      primed=true
      for(const id of clips)read(id,null,true)
    }
    if(!state.driving){
      if(enabled){
        enabled=false
        for(const {amp} of layers.values())amp.gain.setTargetAtTime(0,now,.114)
      }else if(layers.size&&now-last>1.39){
        for(const {voice,amp,filter} of layers.values()){
          voice.stop()
          amp.disconnect()
          filter.disconnect()
        }
        layers.clear()
      }
      return 0
    }
    const car=state.motor,speed=car?.rotation??Math.abs(state.speed||0)
    const model=car?.model||0,reverse=!!car?.reverse
    const variant=tuning[model]||1,wear=clamp((state.damage-.04)/1.72)
    const demand=clamp(car?.load||0),road=clamp(state.speed/19)
    const dt=Math.max(.018,Math.min(.173,now-last))
    last=now
    if(!enabled){
      enabled=true
      gear=speed>11.6?2:speed>5.56?1:0
      lastShift=now-1
      blend=slip=0
    }
    for(const id of clips)if(!layers.has(id)&&sources.has(id)){
      const voice=keep(ctx.createBufferSource())
      const filter=ctx.createBiquadFilter(),amp=gain(ctx,bus.effects,0)
      filter.type='lowpass'
      filter.Q.value=-2.4
      voice.loop=true
      voice.buffer=sources.get(id)
      voice.connect(filter).connect(amp)
      voice.start(0,.13+model*.219)
      layers.set(id,{voice,amp,filter})
    }
    const previous=gear
    if(reverse)gear=0
    else if(now-lastShift>.357){
      if(gear<2&&speed>[6.84,13.71][gear])gear++
      else if(gear&&speed<[0,4.51,10.5][gear])gear--
    }
    if(gear!==previous)lastShift=now
    const clutch=clamp((now-lastShift)/.211)
    blend+=(demand*clutch-blend)*(1-Math.exp(-13*dt))
    slip+=(clamp(car?.slip||0)-slip)*(1-Math.exp(-15*dt))
    const miss=wear*wear*clamp(.57*Math.sin(19*now)+.65*Math.cos(29*now))
    const rate=.667+.831*clamp(speed/[7.82,15.46,24.94][gear])+.19*blend+.083*slip-.078*miss
    const cab=!!state.firstPerson
    const shade=cab?.73:1
    const push=(.87+.13*clutch)*(1-.42*miss)
    function mix(id,level,pitch,cutoff,t){
      const layer=layers.get(id)
      if(!layer)return
      layer.voice.playbackRate.setTargetAtTime(pitch,now,t)
      layer.amp.gain.setTargetAtTime(level,now,t*.69)
      layer.filter.frequency.setTargetAtTime(cutoff,now,.14)
    }
    mix('low',(.112-.059*road+.073*wear)*push,variant*(.717+.37*rate),shade*(900+500*wear+350*blend),.124)
    mix('power',(.037+.174*blend+.029*road)*push,variant*rate,shade*(1485+1047*blend+479*wear),.089)
    mix('rubber',(.032*road+.28*slip)*shade,.591+road*.394+.162*slip,shade*(1721+919*road+2103*slip),.047)
    // The quieter synthesized fundamental underneath follows the same shift.
    return layers.has('power')?rate*variant:0
  }
  return {update,get gear(){return enabled?gear+1:0},get layers(){return layers.size}}
}
