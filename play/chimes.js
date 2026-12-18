// The menu borrows the Opal Room's felt hammers and vibraphone. A little
// brass catch moves with the cursor, while the stamp has a wooden foot
// and a second, lighter strike as its spring returns.
export function createChimes(ctx,output,bank) {
  const felt=ctx.createBiquadFilter()
  felt.type='lowpass'
  felt.frequency.value=2940
  felt.Q.value=-1.6
  felt.connect(output)
  const voices=new Set()
  const last={move:-Infinity,pick:-Infinity,back:-Infinity,stamp:-Infinity}
  let until=0,focus=0

  function play(id) {
    if(!Object.hasOwn(last,id))return false
    // A single gesture can generate pointer, keyboard and focus events.
    // Use wall time here since a paused city can have a stopped audio clock.
    const now=performance.now()
    if(now-last[id]<(id==='stamp'?360:id==='move'?86:125))return false
    if(id==='move'&&now-Math.max(last.pick,last.back,last.stamp)<140)return false
    last[id]=now
    const at=ctx.currentTime+.004
    function hit(voice,key,delay,level,decay,side=0) {
      const sample=bank.get(voice,key)
      const source=ctx.createBufferSource()
      const amp=ctx.createGain(),pan=ctx.createStereoPanner()
      const start=at+delay,peak=level*sample.volume
      const attack=voice==='piano'?.009:voice==='vibes'?.004:.0007
      source.buffer=sample.buffer
      source.playbackRate.value=2**((key-sample.key)/12)
      const end=start+Math.min(decay,(source.buffer.duration-sample.offset)/source.playbackRate.value)
      pan.pan.value=side
      amp.gain.setValueAtTime(0,start)
      amp.gain.linearRampToValueAtTime(peak,start+attack)
      amp.gain.exponentialRampToValueAtTime(.00001,end)
      source.connect(amp).connect(pan).connect(felt)
      voices.add(source)
      source.onended=()=>{
        voices.delete(source)
        source.disconnect()
        amp.disconnect()
        pan.disconnect()
      }
      source.start(start,sample.offset)
      source.stop(end+.003)
      until=Math.max(until,end+.004)
    }
    if(id==='move') {
      const turn=(focus++%2)?.7:-.7
      hit('ratchet',63+turn,0,.076,.094)
      hit('vibes',74,.002,.023,.117,turn*.084)
    } else if(id==='pick') {
      hit('tick',62,0,.073,.13)
      hit('piano',62,.005,.093,.427,-.104)
      hit('vibes',69,.049,.054,.397,.135)
    } else if(id==='back') {
      hit('ratchet',57,0,.085,.102)
      hit('vibes',65,.003,.038,.236,.086)
      hit('piano',57,.051,.079,.366,-.136)
    } else {
      hit('bump',65,0,.131,.249)
      hit('ratchet',49,.004,.145,.126)
      hit('tick',56,.089,.097,.168)
      // D minor with the same added ninth as the opening bar.
      hit('piano',50,.008,.083,.552,-.092)
      hit('piano',65,.089,.071,.483,-.048)
      hit('vibes',69,.128,.058,.654,.072)
      hit('vibes',76,.201,.042,.711,.183)
    }
    return true
  }
  function stop(fade=0) {
    const end=ctx.currentTime+fade
    for(const source of voices)source.stop(end)
    voices.clear()
    until=0
  }
  return {play,stop,get until(){return until}}
}
