// Independent sources at two gramophone horns and the piano soundboard.
// Directivity and damping are in camera space so moving from one window
// to the next reveals each room without changing the rest of the mix.
function room(ctx,[x,y,z],radius,record=false) {
  let output,filter,level,pan
  const ear=ctx.camera.position
  const right=ctx.camera.matrixWorld.elements
  ctx.updates.push(()=>{
    const dx=x-ear.x,dz=z-ear.z,dy=y-ear.y
    const d2=dx*dx+dy*dy+dz*dz
    const bus=ctx.sound?.musicBus
    if(d2>=radius*radius||ctx.sound?.state!=='playing'||bus?.context?.state!=='running'||globalThis.document?.hidden) {
      if(output){
        output.disconnect()
        filter.disconnect()
        level.disconnect()
        pan.disconnect()
        output=filter=level=pan=null
      }
      return
    }
    const audio=bus.context
    if(!output) {
      output=audio.createBiquadFilter()
      output.type='highpass'
      output.frequency.value=record?325:94
      output.Q.value=.491
      filter=audio.createBiquadFilter()
      filter.type='lowpass'
      filter.Q.value=.535
      level=audio.createGain()
      level.gain.value=0
      pan=audio.createStereoPanner()
      output.connect(filter).connect(level).connect(pan).connect(bus)
    }
    const d=Math.sqrt(d2)
    const near=1-Math.max(0,(d-1.321)/(radius-1.321))
    const ease=near*near*(3-2*near)
    const side=(dx*right[0]+dz*right[2])/Math.max(1.25,d)
    const t=audio.currentTime
    level.gain.setTargetAtTime(ease,t,.068)
    filter.frequency.setTargetAtTime(476+(record?1487:1950)*ease,t,.085)
    pan.pan.setTargetAtTime(.764*side,t,.043)
  })
  return (voice,key,length,volume)=>{
    if(output)ctx.sound.roomNote?.(output,voice,key,length,volume)
  }
}

// The actor calls this once per hand per pose. Only the first pose
// of a strike sounds a note. The melody and fingers use the same key.
export function practice(ctx,position) {
  const play=room(ctx,position,7.94)
  const bass=[48,55,53,50,44,51,43,47,48,51,46,53,44,48,50,47]
  const treble=[67,72,74,75,77,75,74,72,67,68,72,75,74,71,67,65,
    63,67,72,75,74,70,65,67,68,72,75,79,77,74,71,74]
  const last=[-1,-1]
  return (right,step)=>{
    const key=right?treble[step%32]:bass[step%16]
    if(step!==last[+right]) {
      last[+right]=step
      const accent=right?step%4===1?1:.77:step%2?.694:.86
      play('piano',key,right?.323:.591,(right?.089:.076)*accent)
    }
    return key
  }
}

export function shellac(ctx,position,violin) {
  const play=room(ctx,position,violin?4.81:7.42,true)
  const phrase=violin?[72,75,79,77,75,74,72,0,67,68,72,75,74,71,67,0]:
    [65,60,63,65,68,67,65,0,60,63,67,72,70,68,65,0]
  let last=-1
  ctx.updates.push((dt,t)=>{
    const k=Math.floor(t*(violin?1.267:1.077))
    if(k===last)return
    last=k
    const key=phrase[k%16]
    if(key)play(violin?'bow':'tenor',key,k%8===6?1.174:.674,violin?.072:.047)
  })
}

// The wireless at the west curb has an independent, band-limited speaker.
// Start the VU arm on the same clock as the reeds, including rests.
export function broadcast(ctx,position) {
  const play=room(ctx,position,8.74,true)
  const lead=[63,0,67,68,70,72,70,0,65,68,0,72,70,68,67,0,
    63,67,70,75,74,0,70,68,67,0,65,68,67,63,0,0]
  const comp=[[48,55,63],[53,60,68],[51,58,67],[46,53,65]]
  let last=-1
  return t=>{
    const beat=t*2.684
    const pulse=Math.floor(beat),f=beat-pulse
    const n=pulse%lead.length
    const key=lead[n]
    if(last!==pulse) {
      last=pulse
      if(key)play('tenor',key,lead[(n+1)%lead.length]?.346:.599,n%4===0?.041:.032)
      if(n%4===0||n%8===3) {
        const notes=comp[Math.floor(n/8)]
        for(const note of notes)play('piano',note,n%8===3?.238:.613,n%8===3?.016:.021)
      }
    }
    return key?(.411+key*.004)*(1-.612*f)+.077*sinusoid(t):.207*(1-f)
  }
}
function sinusoid(t){return Math.cos(t*21.3)*Math.sin(t*5.72)}
